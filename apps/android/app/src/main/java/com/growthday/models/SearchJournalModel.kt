package com.growthday.models

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarToday
import androidx.compose.material.icons.filled.Eco
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.NightsStay
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material.icons.filled.WbSunny
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.graphql.GraphQLRequest
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.datastore.generated.model.GrowthCoinTransaction
import com.amplifyframework.datastore.generated.model.GrowthCoinTransactionSource
import com.amplifyframework.datastore.generated.model.GrowthCoinTransactionSourceEvent
import com.amplifyframework.datastore.generated.model.Journal
import com.amplifyframework.datastore.generated.model.JournalType
import com.growthday.R
import com.growthday.domain.usecase.GetDashboardCardItemByIdUseCase
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.requests.listJournalByOwner
import com.growthday.services.api.requests.listJournalByParentId
import com.growthday.services.api.requests.searchJournal
import com.growthday.services.api.response.Response
import dagger.hilt.android.lifecycle.HiltViewModel
import journalPromptQuestions
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.format.DateTimeFormatter
import java.util.Locale
import javax.inject.Inject

@HiltViewModel
class SearchJournalModel @Inject constructor(
    private val getDashboardCardItemByIdUseCase: GetDashboardCardItemByIdUseCase
) : ViewModel() {

    // State flows to hold the current list of journals, selected journal type, loading status, and query
    val journals = MutableStateFlow<List<Journal>>(emptyList())
    val isCreated = MutableStateFlow(false)
    val isDeleted = MutableStateFlow(false)
    val shouldOpenUpdate = MutableStateFlow<String?>(null)
    val selectedJournalType = MutableStateFlow<JournalType?>(null)
    val isLoading = MutableStateFlow(false)
    private val hasMoreData = MutableStateFlow(true)
    val query = MutableStateFlow("")
    val growthCoin = MutableStateFlow<GrowthCoinTransaction?>(null)

    private var currentFrom: Int = 0
    private val pageSize: Int = 10
    private var isFetching: Boolean = false
    private var _growthCoinTransactionModel = GrowthCoinTransactionModel()
    private var parentId: String? = null

    private var nextRequest: GraphQLRequest<PaginatedResult<Journal>>? = null

    init {
        searchJournals()
    }

    fun updateQuery(newQuery: String) {
        query.value = newQuery.trim()
    }

    fun resetGrowthCoin() {
        growthCoin.value = null
    }

    fun updateSelectedJournalType(journalType: JournalType?) {
        selectedJournalType.value = journalType
    }

    // Reset the state of the view model
    private fun resetState() {
        journals.value = emptyList()
        currentFrom = 0
        hasMoreData.value = true
        isLoading.value = true
        nextRequest = null
    }

    fun searchJournals() {
        resetState()
        loadMoreJournals()
    }

    fun loadMoreJournals() {
        if (isFetching || !hasMoreData.value) return

        isFetching = true

        viewModelScope.launch {
            try {
                if (parentId != null) {
                    val response = listJournalByParentId(
                        parentId = parentId.orEmpty(),
                        limit = pageSize,
                        sortDirection = "DESC",
                        nextRequest = nextRequest
                    )

                    response.let { result ->
                        journals.value += result.items
                        if (result.hasNextResult()) {
                            nextRequest = result.requestForNextResult
                            hasMoreData.value = true
                        } else {
                            hasMoreData.value = false
                            nextRequest = null
                        }
                    }
                } else if (query.value.isNotEmpty() || selectedJournalType.value != null) {
                    val journalTypeStrings = selectedJournalType.value?.let { listOf(it.name) }
                    val response =
                        searchJournal(query.value, journalTypeStrings, currentFrom, pageSize)

                    response?.let { newJournals ->
                        journals.value += newJournals
                        hasMoreData.value = newJournals.size == pageSize
                        if (hasMoreData.value) {
                            currentFrom += pageSize
                        }
                    } ?: run {
                        hasMoreData.value = false
                    }
                } else {
                    val owner = AuthSessionModel.getUser().userId
                    val response = listJournalByOwner(owner, pageSize, "DESC", null)
                    response.let { result ->
                        journals.value += result.items
                        if (result.hasNextResult()) {
                            nextRequest = result.requestForNextResult
                            hasMoreData.value = true
                        } else {
                            hasMoreData.value = false
                            nextRequest = null
                        }
                    }
                }
            } catch (e: Exception) {
                println("Error loading more journals: ${e.message}")
                hasMoreData.value = false
            } finally {
                isLoading.value = false
                isFetching = false
            }
        }
    }

    fun deleteJournal(journal: Journal) {
        viewModelScope.launch {
            val index = journals.value.indexOfFirst { it.id == journal.id }

            if (index == -1) {
                // Journal is not in the list, perform API call without optimistic update
                performDeleteRequest(journal)
                return@launch
            }

            // Journal is found, perform optimistic update
            val updatedJournals = journals.value.toMutableList()
            val removedJournal = updatedJournals.removeAt(index)
            journals.value = updatedJournals

            val req = ModelMutation.delete(journal) as AppSyncGraphQLRequest
            val response = GrowthDayAPI.mutate(req)

            if (response == null) {
                // Undo the optimistic update if the deletion fails
                updatedJournals.add(index, removedJournal)
                journals.value = updatedJournals
            } else {
                isDeleted.update { true }
            }
        }
    }

    private suspend fun performDeleteRequest(journal: Journal) {
        GrowthDayAPI.mutate(ModelMutation.delete(journal) as AppSyncGraphQLRequest)
    }

    fun updateJournal(journal: Journal) {
        viewModelScope.launch {
            val index = journals.value.indexOfFirst { it.id == journal.id }

            if (index == -1) {
                // Journal is not in the list, simply perform the API call
                performUpdateRequest(journal)
                return@launch
            }

            // Journal is found, perform optimistic update
            val updatedJournals = journals.value.toMutableList()
            val originalJournal = updatedJournals[index]
            updatedJournals[index] = journal
            journals.value = updatedJournals

            val response = GrowthDayAPI.mutate(
                ModelMutation.update(
                    journal.copyOfBuilder().owner(null).build()
                ) as AppSyncGraphQLRequest
            )

            if (response == null) {
                // Undo the optimistic update if the update fails
                updatedJournals[index] = originalJournal
                journals.value = updatedJournals
            } else {
                // Update the journal with the response from the server
                updatedJournals[index] = response
                journals.value = updatedJournals
            }
        }
    }

    private suspend fun performUpdateRequest(journal: Journal) {
        GrowthDayAPI.mutate(
            ModelMutation.update(
                journal.copyOfBuilder().owner(null).build()
            ) as AppSyncGraphQLRequest
        )
    }

    fun createJournal(journal: Journal) {
        viewModelScope.launch {
            val owner = AuthSessionModel.getUser().userId
            val updatedJournal = journal.copyOfBuilder()
                .owner(owner)
                .let { builder ->
                    parentId?.let {
                        builder.parentId(it)
                    }
                    builder.build()
                }
            val response =
                GrowthDayAPI.mutate(ModelMutation.create(updatedJournal) as AppSyncGraphQLRequest)
            response?.let {
                if (selectedJournalType.value == null || response.journalType == selectedJournalType.value) {
                    journals.value = listOf(it) + journals.value
                }

                val coinTransaction = _growthCoinTransactionModel.createGrowthCoinTransaction(
                    coinsAdded = 1,
                    source = GrowthCoinTransactionSource.JOURNAL,
                    sourceEvent = GrowthCoinTransactionSourceEvent.JOURNAL_CREATED,
                    shouldNotAddCoinsCallback = shouldNotAddCoinsCallback
                )

                if (coinTransaction != null) {
                    growthCoin.value = coinTransaction
                }
                isCreated.update { true }
            }
            parentId = null
        }
    }

    suspend fun getGrowthLoopPrompt(id: String): String? {
        var prompt: String? = null
        getDashboardCardItemByIdUseCase.invoke(id).collect { response ->
            when (response) {
                is Response.Loading -> {}
                is Response.Error -> {}
                is Response.Success -> {
                    prompt = response.data.customPrompt
                }
            }
        }
        return prompt
    }

    fun setParentId(parentId: String) {
        this.parentId = parentId
    }

    fun cleanIsCreated() {
        isCreated.update { false }
    }

    fun cleanIsDeleted() {
        isDeleted.update { false }
    }

    fun shouldOpenUpdate(id: String?) {
        shouldOpenUpdate.update { id }
    }

    private val shouldNotAddCoinsCallback: ShouldNotAddCoinsCallback =
        { _, mostRecentTransactionBySourceEvent, _ ->
            if (mostRecentTransactionBySourceEvent != null) {
                val formatter = DateTimeFormatter.ISO_DATE_TIME
                val mostRecentTransactionCreatedAt = LocalDateTime.parse(
                    mostRecentTransactionBySourceEvent.createdAt.toString(),
                    formatter
                )
                LocalDate.now().isEqual(mostRecentTransactionCreatedAt.toLocalDate())
            } else {
                false
            }
        }
}

// Extension property to get the display name of a JournalType
val JournalType.displayName: String
    get() = when (this) {
        JournalType.MORNING_MINDSET -> "Morning Mindset"
        JournalType.EVENING_REVIEW -> "Evening Review"
        JournalType.GROWTH_PROMPT -> "Growth Prompt"
        JournalType.WEEKLY_REVIEW -> "Weekly Review"
        JournalType.MONTHLY_REVIEW -> "Monthly Review"
        JournalType.CUSTOM -> "Custom"
    }

// Extension property to get the icon of a JournalType
val JournalType.icon: Int
    get() = when (this) {
        JournalType.MORNING_MINDSET -> R.drawable.ic_journal_morning
        JournalType.EVENING_REVIEW -> R.drawable.ic_journal_evening
        JournalType.GROWTH_PROMPT -> R.drawable.ic_journal_growth
        JournalType.WEEKLY_REVIEW -> R.drawable.ic_journal_weekly
        JournalType.MONTHLY_REVIEW -> R.drawable.ic_journal_monthly
        JournalType.CUSTOM -> R.drawable.ic_journal_custom
    }

// Extension property to questions
val Journal.questions: List<String>
    get() {
        return when {
            !customPrompts.isNullOrEmpty() -> {
                customPrompts.mapNotNull { it?.trim() }
            }
            journalType != null -> {
                journalPromptQuestions[journalType] ?: emptyList()
            }
            else -> emptyList()
        }
    }

val Journal.formattedDate: String
    get() {
        val formatter = SimpleDateFormat("MMMM d, yyyy", Locale.getDefault())
        return formatter.format(this.datetime.toDate())
    }

val Journal.allowedImageCount: Int
    get() = 10 - (this.images?.count() ?: 0)
