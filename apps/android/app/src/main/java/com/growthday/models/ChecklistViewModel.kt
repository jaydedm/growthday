package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.Checklist
import com.amplifyframework.datastore.generated.model.ChecklistItem
import com.amplifyframework.datastore.generated.model.DayOfWeek
import com.amplifyframework.datastore.generated.model.ItemCompletion
import com.amplifyframework.datastore.generated.model.ItemFrequency
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.domain.usecase.GetGrowthLoopStepByIdUseCase
import com.growthday.domain.usecase.PrepareChecklistForDateUseCase
import com.growthday.domain.usecase.TrackGrowthLoopStepEventUseCase
import com.growthday.domain.usecase.UpsertGrowthLoopProgressUseCase
import com.growthday.extensions.getLocalDate
import com.growthday.extensions.getLocalEndDate
import com.growthday.models.room.entities.GrowthLoopStepModel
import com.growthday.models.state.ChecklistDataState
import com.growthday.models.state.ChecklistState
import com.growthday.models.state.ChecklistUIState
import com.growthday.models.state.CombinedChecklistItem
import com.growthday.services.analytics.GrowthLoopEventType
import com.growthday.services.api.requests.CheckListRequests
import com.growthday.services.api.response.Response
import com.growthday.utils.getCurrentLocalDate
import com.growthday.utils.getRequiredPlaceholderChecklistItems
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.datetime.LocalDate
import kotlinx.datetime.format
import javax.inject.Inject

@HiltViewModel
class ChecklistViewModel @Inject constructor(
    private val getGrowthLoopStepByIdUseCase: GetGrowthLoopStepByIdUseCase,
    private val upsertProgressUseCase: UpsertGrowthLoopProgressUseCase,
    private val trackGrowthLoopStepEventUseCase: TrackGrowthLoopStepEventUseCase,
    private val prepareChecklist: PrepareChecklistForDateUseCase
) : ViewModel() {

    companion object {
        private val CURRENT_DATE = getCurrentLocalDate()
    }

    val isCelebrationModalPresented = MutableStateFlow(false)
    val selectedDate = MutableStateFlow(CURRENT_DATE)

    private val checklistData = MutableStateFlow<ChecklistDataState>(ChecklistDataState.Loading)
    private val uiState = MutableStateFlow<ChecklistUIState>(ChecklistUIState())

    val state: StateFlow<ChecklistState> = combine(
        checklistData,
        uiState,
    ) { data, ui ->
        ChecklistState.Data(
            dataState = data,
            uiState = ui
        )
    }.stateIn(
        viewModelScope,
        SharingStarted.Lazily,
        ChecklistState.Loading
    )

    init {
        if (checklistData.value is ChecklistDataState.Loading) {
            viewModelScope.launch {
                prepareChecklist.invoke(CURRENT_DATE).collect {
                    checklistData.value = when (it) {
                        is Response.Loading -> ChecklistDataState.Loading
                        is Response.Error -> ChecklistDataState.Error
                        is Response.Success -> it.data
                    }
                }
            }
        }
    }

    fun addPlaceholderItem() {
        viewModelScope.launch {
            val owner = Amplify.Auth.getCurrentUser().userId
            val item = ChecklistItem.builder()
                .owner(owner)
                .title("")
                .frequency(ItemFrequency.NONE)
                .date(selectedDate.value.format(LocalDate.Formats.ISO))
                .weekday(DayOfWeek.NONE)
                .build()
            val itemCompletion = ItemCompletion.builder()
                .itemId(item.id)
                .completed(false)
                .deleted(false)
                .build()
            addCombinedItem(
                CombinedChecklistItem(
                    id = item.id,
                    item = item,
                    itemCompletion = itemCompletion,
                    itemType = ChecklistItemType.PLACEHOLDER
                )
            )
            updateUIState {
                it.copy(
                    focusedItemId = item.id
                )
            }
        }
    }

    fun fetchChecklistForToday() {
        viewModelScope.launch {
            prepareChecklist.invoke(getCurrentLocalDate()).collect {
                checklistData.value = when (it) {
                    is Response.Success -> it.data
                    else -> checklistData.value
                }
            }
        }
    }

    fun setDate(date: LocalDate) {
        selectedDate.value = date
        viewModelScope.launch {
            prepareChecklist.invoke(date).collect {
                checklistData.value = when (it) {
                    is Response.Loading -> ChecklistDataState.Loading
                    is Response.Error -> ChecklistDataState.Error
                    is Response.Success -> it.data
                }
            }
        }
    }

    /**
     * Converts a [CombinedChecklistItem] of type [ChecklistItemType.PLACEHOLDER] to
     * [ChecklistItemType.REAL], and stores the new checklist item in dynamo, and upserts
     * the checklist for the selected date
     * */
    fun add(
        itemId: String,
        taskName: String,
        growthLoopStepId: String? = null
    ) {
        viewModelScope.launch {
            val currentData = (checklistData.value as? ChecklistDataState.Data)
            if (currentData == null) return@launch
            var newCombinedItem: CombinedChecklistItem? = null
            val currentChecklist = currentData.checklist


            // Update local state
            updatedCombinedChecklistItem(itemId, selectedDate.value) { item ->
                val updatedItem = item.copy(
                    item = item.item.copyOfBuilder().title(taskName).build(),
                    itemType = ChecklistItemType.REAL
                )
                newCombinedItem = updatedItem
                updatedItem
            }

            // Create new item in DB
            newCombinedItem?.let {
                CheckListRequests.create(it.item)
            }

            // TODO: Test
            growthLoopStepId?.let {
                val realItems = currentData.items.filter { it.itemType == ChecklistItemType.REAL }
                if (realItems.count() == 0) {
                    trackGrowthLoopStepEventUseCase.invoke(
                        cardId = it,
                        eventType = GrowthLoopEventType.TASK_STARTED
                    )
                }
            }

            when (currentChecklist) {
                null -> createChecklist(itemId)
                else -> {
                    var updatedChecklist: Checklist? = null
                    updateChecklist { checklist ->
                        newCombinedItem?.let {
                            val updatedItems = checklist.items + it.itemCompletion
                            updatedChecklist = checklist.copyOfBuilder()
                                .started(true)
                                .items(updatedItems)
                                .build()
                            updatedChecklist
                        } ?: checklist

                    }
                    updatedChecklist?.let {
                        CheckListRequests.update(it)
                    }
                }
            }
        }
    }

    fun delete(itemId: String, includeAllFutureInstances: Boolean = false) {
        val currentData = (checklistData.value as? ChecklistDataState.Data) ?: return
        var updatedChecklist: Checklist? = currentData.checklist
        var deletedCombinedItem: CombinedChecklistItem? = null

        // Delete the local CombinedChecklistItem
        // If it's a recurring item and user wants to delete all future instances,
        // set the end date for the ChecklistItem
        updatedCombinedChecklistItem(itemId, selectedDate.value) { item ->
            deletedCombinedItem = item.copy(
                itemCompletion = item.itemCompletion.copyOfBuilder().deleted(true).build(),
                item = if (includeAllFutureInstances) {
                    item.item.copyOfBuilder()
                        .endDate(selectedDate.value.format(LocalDate.Formats.ISO))
                        .build()
                } else {
                    item.item
                }
            )
            deletedCombinedItem
        }

        when (currentData.checklist) {
            // Create a checklist if necessary - handles the case where user deletes a recurring task
            // before the checklist exists
            null -> {
                viewModelScope.launch {
                    createChecklist(itemId)
                }
            }

            else -> {
                // Set the Checklist.item (ItemCompletion) to deleted locally to hide the item
                updateChecklist { checklist ->
                    deletedCombinedItem?.let {
                        var updatedItems = checklist.items.map {
                            if (it.itemId == itemId) {
                                it.copyOfBuilder().deleted(true).build()
                            } else {
                                it
                            }
                        }
                        if (updatedItems.firstOrNull { it.itemId == itemId } == null) {
                            updatedItems = updatedItems + it.itemCompletion
                        }
                        updatedChecklist = checklist.copyOfBuilder()
                            .items(updatedItems)
                            .build()
                        updatedChecklist
                    } ?: checklist
                }

                // Add any placeholder items if necessary
                // There should always be at least 3 items (REAL or PLACEHOLDER) per requirements
                (checklistData.value as? ChecklistDataState.Data)?.let {
                    val requiredPlaceholderCount = maxOf(
                        0,
                        (3 - (it.items.count()))
                    )

                    val placeholderItems = getRequiredPlaceholderChecklistItems(
                        it.checklist!!.owner,
                        requiredPlaceholderCount,
                        selectedDate.value
                    )
                    val updatedData = it.copy(
                        items = it.items + placeholderItems
                    )

                    checklistData.update { updatedData }
                }

                // Update the checklist in dynamo
                viewModelScope.launch {
                    updatedChecklist?.let {
                        CheckListRequests.update(it)
                    }
                }
            }
        }

        // If it's a recurring item and user wants to delete all future instances,
        // update the ChecklistItem with the end date in Dynamo
        if (includeAllFutureInstances) {
            deletedCombinedItem?.let {
                viewModelScope.launch {
                    CheckListRequests.update(it.item)
                }
            }
        }
    }

    /**
     * Updates [ItemCompletion.completed] for the [ChecklistItem] with the given [itemId],
     * and updates/creates the [Checklist] for the selected date in the DB.
     * */
    fun setItemCompleted(itemId: String, isComplete: Boolean) {
        val currentData = (checklistData.value as? ChecklistDataState.Data) ?: return

        updatedCombinedChecklistItem(itemId, selectedDate.value) { item ->
            item.copy(
                itemCompletion = item.itemCompletion.copyOfBuilder()
                    .completed(isComplete)
                    .build()
            )
        }

        // IF THIS IS THE THIRD ITEM COMPLETED, SHOW CELEBRATION MODAL

        when (currentData.checklist) {
            null -> {
                viewModelScope.launch {
                    createChecklist(itemId)
                }
            }

            else -> {
                var updatedChecklist: Checklist? = null

                updateChecklist { checklist ->
                    var updatedItems = checklist.items.map {
                        if (it.itemId == itemId) {
                            it.copyOfBuilder().completed(true).build()
                        } else {
                            it
                        }
                    }
                    if (updatedItems.firstOrNull { it.itemId == itemId } == null) {
                        updatedItems = updatedItems + ItemCompletion.builder()
                            .itemId(itemId)
                            .deleted(false)
                            .completed(true)
                            .build()
                    }
                    updatedChecklist = checklist.copyOfBuilder()
                        .items(updatedItems)
                        .build()
                    updatedChecklist
                }
                viewModelScope.launch {
                    updatedChecklist?.let {
                        CheckListRequests.update(it)
                    }
                }
            }
        }
    }

    fun unfocusChecklistItem() {
        updateUIState {
            it.copy(
                focusedItemId = null
            )
        }
    }

    private fun createChecklist(newItemId: String) {
        val dateString = selectedDate.value.format(LocalDate.Formats.ISO)
        viewModelScope.launch {
            val owner = AuthSessionModel.getUser().userId
            val currentData = (checklistData.value as? ChecklistDataState.Data) ?: return@launch
            val items =
                currentData.items.filter { it.itemType == ChecklistItemType.REAL }
                    .map { it.itemCompletion }
            val newItem = items.firstOrNull { it.itemId == newItemId } ?: return@launch

            val checklistBuilder = Checklist.builder()
                .owner(owner)
                .date(dateString)
                .items(items)

            if (newItem.completed) {
                checklistBuilder.started(true)
            }

            val newChecklist = checklistBuilder.build()

            checklistData.update { state ->
                when (state) {
                    is ChecklistDataState.Data -> state.copy(
                        checklist = newChecklist
                    )

                    else -> state
                }
            }
            CheckListRequests.create(newChecklist)
        }
    }

    fun changeTaskTitle(
        newTitle: String,
        itemId: String,
        includeAllFutureInstances: Boolean = false
    ) {
        val currentData = (checklistData.value as? ChecklistDataState.Data) ?: return
        val combinedItem = currentData.items.firstOrNull { it.id == itemId } ?: return

        when {
            combinedItem.item.frequency != ItemFrequency.NONE && includeAllFutureInstances -> {
                renameFutureInstances(itemId, newTitle)
            }

            combinedItem.item.frequency != ItemFrequency.NONE && !includeAllFutureInstances -> {
                renameSingleRecurringInstance(itemId, newTitle)
            }

            else -> {
                renameNonRecurringTask(itemId, newTitle)
            }
        }
    }

    private fun renameFutureInstances(itemId: String, newTitle: String) {
        var oldCombinedItem: CombinedChecklistItem? = null
        val dateString = selectedDate.value.format(LocalDate.Formats.ISO)

        updatedCombinedChecklistItem(itemId, selectedDate.value) { item ->
            oldCombinedItem = item.copy(
                item = item.item.copyOfBuilder().endDate(dateString).build(),
            )
            oldCombinedItem
        }

        oldCombinedItem?.let {
            var updatedChecklist: Checklist? = null

            val newChecklistItem = ChecklistItem.builder()
                .owner(it.item.owner)
                .title(newTitle)
                .frequency(it.item.frequency)
                .date(dateString)
                .weekday(it.item.weekday)
                .build()

            val newCombinedItem = CombinedChecklistItem(
                id = newChecklistItem.id,
                item = newChecklistItem,
                itemType = ChecklistItemType.REAL,
                itemCompletion = ItemCompletion.builder()
                    .itemId(newChecklistItem.id)
                    .completed(it.itemCompletion.completed)
                    .deleted(false)
                    .build()
            )

            addCombinedItem(newCombinedItem)

            updateChecklist { checklist ->
                updatedChecklist = checklist.copyOfBuilder()
                    .items(checklist.items + newCombinedItem.itemCompletion)
                    .build()
                updatedChecklist
            }

            viewModelScope.launch {
                CheckListRequests.update(it.item)
                CheckListRequests.create(newCombinedItem.item)
            }

            updatedChecklist?.let {
                viewModelScope.launch {
                    CheckListRequests.update(it)
                }
            }
        }
    }

    private fun renameSingleRecurringInstance(
        itemId: String,
        newTitle: String
    ) {
        var oldCombinedItem: CombinedChecklistItem? = null
        val dateString = selectedDate.value.format(LocalDate.Formats.ISO)

        updatedCombinedChecklistItem(itemId, selectedDate.value) { item ->
            oldCombinedItem = item.copy(
                itemCompletion = item.itemCompletion.copyOfBuilder().deleted(true).build(),
            )
            oldCombinedItem
        }

        oldCombinedItem?.let {
            var updatedChecklist: Checklist? = null
            val newChecklistItem = ChecklistItem.builder()
                .owner(it.item.owner)
                .title(newTitle)
                .frequency(ItemFrequency.NONE)
                .date(dateString)
                .weekday(DayOfWeek.NONE)
                .build()

            val newCombinedItem = CombinedChecklistItem(
                id = newChecklistItem.id,
                item = newChecklistItem,
                itemType = ChecklistItemType.REAL,
                itemCompletion = ItemCompletion.builder()
                    .itemId(newChecklistItem.id)
                    .completed(it.itemCompletion.completed)
                    .deleted(false)
                    .build()
            )

            addCombinedItem(newCombinedItem)

            updateChecklist { checklist ->
                val itemCompletions = checklist.items
                updatedChecklist = checklist.copyOfBuilder()
                    .items(itemCompletions.map {
                        if (it.itemId == itemId) {
                            it.copyOfBuilder().deleted(true).build()
                        } else {
                            it
                        }
                    })
                    .build()
                updatedChecklist
            }

            viewModelScope.launch {
                CheckListRequests.update(it.item)
                CheckListRequests.create(newCombinedItem.item)
            }

            updatedChecklist?.let {
                viewModelScope.launch {
                    CheckListRequests.update(it)
                }
            }
        }
    }

    private fun renameNonRecurringTask(
        itemId: String,
        newTitle: String
    ) {
        var updatedCombinedItem: CombinedChecklistItem? = null

        updatedCombinedChecklistItem(itemId, selectedDate.value) { item ->
            updatedCombinedItem =
                item.copy(item = item.item.copyOfBuilder().title(newTitle).build())
            updatedCombinedItem
        }

        updatedCombinedItem?.let {
            viewModelScope.launch {
                CheckListRequests.update(it.item)
            }
        }
    }

    private fun updatedCombinedChecklistItem(
        itemId: String,
        date: LocalDate,
        transform: (CombinedChecklistItem) -> CombinedChecklistItem
    ) {
        checklistData.update { state ->
            when (state) {
                is ChecklistDataState.Data -> {

                    val updatedItems = state.items.map {
                        if (it.id == itemId) {
                            transform(it)
                        } else it
                    }

                    val placeholderItems =
                        updatedItems.filter { it.itemType == ChecklistItemType.PLACEHOLDER }

                    val activeItems = updatedItems.filter {
                        it.itemCompletion.deleted.not() &&
                            it.itemType == ChecklistItemType.REAL &&
                            it.item.getLocalDate() <= date &&
                            (it.item.getLocalEndDate() == null ||
                                it.item.getLocalEndDate()
                                    ?.let { endDate -> endDate > date } == true)
                    }.sortedByDescending { it.item.frequency }

                    state.copy(
                        items = activeItems + placeholderItems
                    )
                }

                else -> state
            }
        }
    }

    private fun addCombinedItem(item: CombinedChecklistItem) {
        checklistData.update { state ->
            when (state) {
                is ChecklistDataState.Data -> {
                    val updatedItems = (state.items + item).sortedByDescending { it.itemType }
                    state.copy(items = updatedItems)
                }

                else -> state
            }
        }
    }

    private fun updateChecklist(
        transform: (Checklist) -> Checklist
    ) {
        checklistData.update { state ->
            when (state) {
                is ChecklistDataState.Data -> state.copy(
                    checklist = if (state.checklist != null) transform(state.checklist) else null
                )

                else -> state
            }
        }
    }

    private fun updateUIState(
        transform: (ChecklistUIState) -> ChecklistUIState
    ) {
        uiState.update {
            transform(it)
        }
    }

    fun setItemRecurrence(
        itemId: String,
        frequency: ItemFrequency
    ) {
        var updatedCombinedItem: CombinedChecklistItem? = null

        updatedCombinedChecklistItem(itemId, selectedDate.value) {
            updatedCombinedItem =
                it.copy(item = it.item.copyOfBuilder().frequency(frequency).build())
            updatedCombinedItem
        }

        updatedCombinedItem?.let {
            viewModelScope.launch {
                CheckListRequests.update(it.item)
            }
        }
    }

    fun removeItemRecurrence(itemId: String) {
        val currentData = (checklistData.value as? ChecklistDataState.Data) ?: return
        val combinedItem = currentData.items.firstOrNull { it.id == itemId } ?: return
        val dateString = selectedDate.value.format(LocalDate.Formats.ISO)
        var updatedChecklist: Checklist? = null
        var oldRecurringItem: ChecklistItem? = null
        var nonRecurringCopy: ChecklistItem? = null

        nonRecurringCopy = ChecklistItem.builder()
            .owner(combinedItem.item.owner)
            .title(combinedItem.item.title)
            .frequency(ItemFrequency.NONE)
            .date(dateString)
            .weekday(DayOfWeek.NONE)
            .build()

        val itemCompletionCopy = ItemCompletion.builder()
            .itemId(nonRecurringCopy.id)
            .completed(combinedItem.itemCompletion.completed)
            .deleted(false)
            .build()

        updatedCombinedChecklistItem(itemId, selectedDate.value) {
            val combinedItem = it.copy(
                item = it.item.copyOfBuilder().endDate(dateString).build(),
            )
            oldRecurringItem = combinedItem.item
            combinedItem
        }

        addCombinedItem(
            CombinedChecklistItem(
                id = nonRecurringCopy.id,
                item = nonRecurringCopy,
                itemCompletion = itemCompletionCopy,
                itemType = ChecklistItemType.REAL
            )
        )

        updateChecklist { checklist ->
            updatedChecklist = checklist.copyOfBuilder().items(
                checklist.items + itemCompletionCopy
            ).build()
            updatedChecklist
        }

        viewModelScope.launch {
            oldRecurringItem?.let {
                CheckListRequests.update(oldRecurringItem)
            }
            CheckListRequests.create(nonRecurringCopy)
            updatedChecklist?.let {
                CheckListRequests.update(it)
            }
        }
    }

    // GROWTH LOOP TASK NOT GETTING MARKED COMPLETE
    suspend fun upsertGrowthLoopProgress(stepId: String) {
        val step: GrowthLoopStepModel? = getGrowthLoopStepByIdUseCase.invoke(stepId)
        if (step != null && step.completeTime != null) return
        upsertProgressUseCase.invoke(stepId)
        trackGrowthLoopStepEventUseCase.invoke(
            cardId = stepId,
            eventType = GrowthLoopEventType.TASK_COMPLETED
        )
    }
}

enum class ChecklistItemType {
    PLACEHOLDER,
    REAL
}
