package com.growthday.models

import android.content.Context
import androidx.compose.runtime.mutableStateOf
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import aws.smithy.kotlin.runtime.time.Instant
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.Journal
import com.amplifyframework.datastore.generated.model.JournalImage
import com.amplifyframework.datastore.generated.model.JournalType
import com.growthday.domain.usecase.TrackGrowthLoopStepEventUseCase
import com.growthday.domain.usecase.UpsertGrowthLoopProgressUseCase
import com.growthday.services.analytics.GrowthLoopEventType
import com.growthday.services.datastore.JournalPreferencesKeys
import com.growthday.services.datastore.readFromJournalDataStore
import com.growthday.services.datastore.saveToJournalDataStore
import com.growthday.views.dashboard.GrowthLoopStep
import dagger.hilt.android.lifecycle.HiltViewModel
import journalPromptQuestions
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.util.UUID
import javax.inject.Inject

/**
 * ViewModel for creating and managing journal entries.
 */
@HiltViewModel
class CreateJournalViewModel @Inject constructor(
    private val upsertGrowthLoopProgressUseCase: UpsertGrowthLoopProgressUseCase,
    private val trackGrowthLoopStepEventUseCase: TrackGrowthLoopStepEventUseCase
) : ViewModel() {
    // Mutable state variables for managing the UI state
    var localSelectedJournalType = mutableStateOf(JournalType.CUSTOM)

    private val _currentQuestionIndex = MutableStateFlow(0)
    val currentQuestionIndex: StateFlow<Int> = _currentQuestionIndex
    var responses = MutableStateFlow(listOf<String>())
    var isTypeChangeAlertPresented = mutableStateOf(false)
    var pendingJournalTypeChange = mutableStateOf<JournalType?>(null)
    var questions = MutableStateFlow(listOf<String>())
    var promptImageUrl = mutableStateOf<String?>(null)
    var imageInputs = MutableStateFlow(listOf<ImageInput>())
    var initialLoadDone = mutableStateOf(false)

    // Derived state to check if the save button should be enabled
    val isSaveEnabled = combine(
        responses,
        imageInputs  // Convert MutableState to StateFlow
    ) { responses, images ->
        responses.any { it.isNotEmpty() } || images.isNotEmpty()
    }.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5000),
        initialValue = false
    )

    /**
     * Initialize questions and responses for the given journal type.
     * Saves the initialized state to DataStore.
     */
    fun initializeQuestionsAndResponses(context: Context, journalType: JournalType) {
        val promptQuestions = journalPromptQuestions[journalType]
        questions.value = when {
            journalType == JournalType.GROWTH_PROMPT -> listOf(promptQuestions?.random() ?: "")
            else -> promptQuestions ?: emptyList()
        }
        responses.value = List(questions.value.size) { "" }
        imageInputs.value = listOf()
        _currentQuestionIndex.value = 0

        // Save to DataStore
        viewModelScope.launch {
            saveToJournalDataStore(context, JournalPreferencesKeys.JOURNAL_TYPE, journalType.name)
            saveToJournalDataStore(context, JournalPreferencesKeys.RESPONSES, responses.value)
            saveToJournalDataStore(context, JournalPreferencesKeys.QUESTIONS, questions.value)
            saveToJournalDataStore(context, JournalPreferencesKeys.IMAGE_INPUTS, imageInputs.value)
        }
    }

    /**
     * Handle the change of journal type.
     * If there are existing responses or images, show a confirmation dialog.
     * Otherwise, initialize the questions and responses for the new journal type.
     */
    fun handleJournalTypeChange(context: Context, newType: JournalType) {
        if (responses.value.any { it.isNotEmpty() } || imageInputs.value.isNotEmpty()) {
            pendingJournalTypeChange.value = newType
            isTypeChangeAlertPresented.value = true
        } else {
            localSelectedJournalType.value = newType
            initializeQuestionsAndResponses(context, newType)
        }
    }

    /**
     * Load initial data from DataStore.
     * If no data is found, initialize with default values.
     */
    fun loadInitialData(context: Context) {
        viewModelScope.launch {
            if (!initialLoadDone.value) {
                val storedJournalType = readFromJournalDataStore(
                    context,
                    JournalPreferencesKeys.JOURNAL_TYPE,
                    String::class.java
                )
                    ?.let { JournalType.valueOf(it) } ?: JournalType.CUSTOM
                val storedImageInputs = readFromJournalDataStore(
                    context,
                    JournalPreferencesKeys.IMAGE_INPUTS,
                    Array<ImageInput>::class.java
                )?.toList() ?: listOf()
                val storedResponses = readFromJournalDataStore(
                    context,
                    JournalPreferencesKeys.RESPONSES,
                    Array<String>::class.java
                )?.toList() ?: listOf()
                val storedQuestions = readFromJournalDataStore(
                    context,
                    JournalPreferencesKeys.QUESTIONS,
                    Array<String>::class.java
                )?.toList() ?: listOf()

                localSelectedJournalType.value = storedJournalType
                responses.value = storedResponses
                questions.value = storedQuestions
                imageInputs.value = storedImageInputs

                if (questions.value.isEmpty()) {
                    initializeQuestionsAndResponses(context, localSelectedJournalType.value)
                }

                initialLoadDone.value = true
            }
        }
    }

    /**
     * Save the journal entry to the server.
     */
    fun saveJournal(
        context: Context,
        localSelectedJournalType: JournalType,
        viewModel: SearchJournalModel,
    ) {
        val newJournal = Journal.builder().datetime(Temporal.DateTime(Instant.now().toString()))
            .journalType(localSelectedJournalType)
            .id(UUID.randomUUID().toString())
            .responses(responses.value)
            .images(imageInputs.value.map {
                JournalImage.builder().s3Key(it.url).height(it.height).width(it.width).build()
            })
            .customPrompts(
                if (localSelectedJournalType == JournalType.GROWTH_PROMPT) listOfNotNull(
                    journalPromptQuestions[localSelectedJournalType]?.firstOrNull()
                ) else emptyList()
            )
            .build()
        viewModel.createJournal(newJournal)
    }

    /**
     * Update a response in the list and save the updated list to DataStore.
     */
    fun updateResponse(context: Context, index: Int, newValue: String) {
        responses.value = responses.value.toMutableList().apply {
            if (index < size) this[index] = newValue else add(newValue)
        }
        viewModelScope.launch {
            saveToJournalDataStore(context, JournalPreferencesKeys.RESPONSES, responses.value)
        }
    }

    /**
     * Add new image inputs to the list and save the updated list to DataStore.
     */
    fun addImageInputs(context: Context, inputs: List<ImageInput>) {
        imageInputs.value = imageInputs.value + inputs
        viewModelScope.launch {
            saveToJournalDataStore(context, JournalPreferencesKeys.IMAGE_INPUTS, imageInputs.value)
        }
    }

    /**
     * Remove an image input from the list and save the updated list to DataStore.
     */
    fun removeImageInput(context: Context, input: ImageInput) {
        imageInputs.value = imageInputs.value.toMutableList().apply {
            removeIf { it.url == input.url }
        }
        viewModelScope.launch {
            saveToJournalDataStore(context, JournalPreferencesKeys.IMAGE_INPUTS, imageInputs.value)
        }
    }

    fun prepareGrowthLoopPrompt(growthLoopStep: GrowthLoopStep) {
        growthLoopStep.data.customPrompt?.let {
            questions.value = listOf(it)
        }
        growthLoopStep.data.image?.url?.let {
            promptImageUrl.value = it
        }
    }

    fun upsertGrowthLoopProgress(id: String) {
        viewModelScope.launch {
            upsertGrowthLoopProgressUseCase.invoke(id)
            trackGrowthLoopStepEventUseCase.invoke(
                cardId = id,
                eventType = GrowthLoopEventType.TASK_COMPLETED
            )
        }
    }

    /**
     * Set the current question index.
     */
    fun setCurrentQuestionIndex(index: Int) {
        _currentQuestionIndex.value = index
    }
}
