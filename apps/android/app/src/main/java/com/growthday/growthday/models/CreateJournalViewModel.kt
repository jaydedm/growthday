package com.growthday.growthday.models
import android.content.Context
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import aws.smithy.kotlin.runtime.time.Instant
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.Journal
import com.amplifyframework.datastore.generated.model.JournalImage
import com.amplifyframework.datastore.generated.model.JournalType
import com.growthday.growthday.services.JournalPreferencesKeys
import com.growthday.growthday.services.readFromDataStore
import com.growthday.growthday.services.saveToDataStore
import journalPromptQuestions
import kotlinx.coroutines.launch
import java.util.UUID

/**
 * ViewModel for creating and managing journal entries.
 */
class CreateJournalViewModel : ViewModel() {
    // Mutable state variables for managing the UI state
    var localSelectedJournalType = mutableStateOf(JournalType.CUSTOM)
    var currentQuestionIndex = mutableStateOf(0)
    var responses = mutableStateOf(listOf<String>())
    var isTypeChangeAlertPresented = mutableStateOf(false)
    var pendingJournalTypeChange = mutableStateOf<JournalType?>(null)
    var questions = mutableStateOf(listOf<String>())
    var imageInputs = mutableStateOf(listOf<ImageInput>())
    var initialLoadDone = mutableStateOf(false)

    // Derived state to check if the save button should be disabled
    val isSaveDisabled = derivedStateOf { responses.value.all { it.isEmpty() } && imageInputs.value.isEmpty() }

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
        currentQuestionIndex.value = 0

        // Save to DataStore
        viewModelScope.launch {
            saveToDataStore(context, JournalPreferencesKeys.JOURNAL_TYPE, journalType.name)
            saveToDataStore(context, JournalPreferencesKeys.RESPONSES, responses.value)
            saveToDataStore(context, JournalPreferencesKeys.QUESTIONS, questions.value)
            saveToDataStore(context, JournalPreferencesKeys.IMAGE_INPUTS, imageInputs.value)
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
                val storedJournalType = readFromDataStore(context, JournalPreferencesKeys.JOURNAL_TYPE, String::class.java)
                    ?.let { JournalType.valueOf(it) } ?: JournalType.CUSTOM
                val storedImageInputs = readFromDataStore(context, JournalPreferencesKeys.IMAGE_INPUTS, Array<ImageInput>::class.java)?.toList() ?: listOf()
                val storedResponses = readFromDataStore(context, JournalPreferencesKeys.RESPONSES, Array<String>::class.java)?.toList() ?: listOf()
                val storedQuestions = readFromDataStore(context, JournalPreferencesKeys.QUESTIONS, Array<String>::class.java)?.toList() ?: listOf()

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
        responses: List<String>,
        imageInputs: List<ImageInput>,
        viewModel: SearchJournalModel,
    ) {
        val newJournal = Journal.builder().datetime(Temporal.DateTime(Instant.now().toString()))
            .journalType(localSelectedJournalType)
            .id(UUID.randomUUID().toString())
            .responses(responses)
            .images(imageInputs.map {
                JournalImage.builder().s3Key(it.url).height(it.height).width(it.width).build()
            })
            .customPrompts(if (localSelectedJournalType == JournalType.GROWTH_PROMPT) listOfNotNull(journalPromptQuestions[localSelectedJournalType]?.firstOrNull()) else emptyList())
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
            saveToDataStore(context, JournalPreferencesKeys.RESPONSES, responses.value)
        }
    }

    /**
     * Add new image inputs to the list and save the updated list to DataStore.
     */
    fun addImageInputs(context: Context, inputs: List<ImageInput>) {
        imageInputs.value = imageInputs.value + inputs
        viewModelScope.launch {
            saveToDataStore(context, JournalPreferencesKeys.IMAGE_INPUTS, imageInputs.value)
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
            saveToDataStore(context, JournalPreferencesKeys.IMAGE_INPUTS, imageInputs.value)
        }
    }

    /**
     * Set the current question index.
     */
    fun setCurrentQuestionIndex(index: Int) {
        currentQuestionIndex.value = index
    }
}
