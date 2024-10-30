package com.growthday.views.journal

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.res.stringResource
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavController
import com.amplifyframework.datastore.generated.model.JournalType
import com.growthday.R
import com.growthday.models.CreateJournalViewModel
import com.growthday.models.SearchJournalModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CreateJournal(
    viewModel: SearchJournalModel,
    navController: NavController? = null,
    isPromptSelected: Boolean = true,
    onJournalCreated: (() -> Unit)? = null,
    modifier: Modifier? = Modifier,
) {
    val context = LocalContext.current

    val createJournalViewModel: CreateJournalViewModel = viewModel()

    LaunchedEffect(Unit) {
        createJournalViewModel.loadInitialData(context)
        if (!isPromptSelected) {
            createJournalViewModel.localSelectedJournalType.value = JournalType.CUSTOM
            createJournalViewModel.initializeQuestionsAndResponses(context, JournalType.CUSTOM)
        }
    }

    val localSelectedJournalType = createJournalViewModel.localSelectedJournalType.value
    val currentQuestionIndex = createJournalViewModel.currentQuestionIndex.value
    val responses = createJournalViewModel.responses.value
    val isTypeChangeAlertPresented = createJournalViewModel.isTypeChangeAlertPresented.value
    val pendingJournalTypeChange = createJournalViewModel.pendingJournalTypeChange.value
    val questions = createJournalViewModel.questions.value
    val imageInputs = createJournalViewModel.imageInputs.value
    val isSaveDisabled = createJournalViewModel.isSaveDisabled.value
    val keyboardController = LocalSoftwareKeyboardController.current

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(color = MaterialTheme.colorScheme.background)
    ) {
        if (navController != null) {
            JournalTopAppBar(
                formattedDate = TodaysFormattedDate(),
                onBackClick = {
                    keyboardController?.hide()
                    navController.popBackStack()
                },
            )
        }

        if (isPromptSelected) {
            JournalTypeSelector(
                localSelectedJournalType = localSelectedJournalType,
                onJournalTypeChange = {
                    createJournalViewModel.handleJournalTypeChange(context, it)
                }
            )
        }

        if (localSelectedJournalType != JournalType.CUSTOM) {
            ClearPromptText { createJournalViewModel.handleJournalTypeChange(context, it) }
        }

        if (questions.isNotEmpty()) {
            JournalImagePickerRow(
                imageInputs = imageInputs,
                onImageDelete = { input -> createJournalViewModel.removeImageInput(context, input) }
            )

            JournalEditor(
                isPromptSelected = isPromptSelected,
                questions = questions,
                responses = responses,
                onTextChanged = { index, newValue ->
                    createJournalViewModel.updateResponse(context, index, newValue)
                },
                onSubmit = {
                    createJournalViewModel.saveJournal(
                        context,
                        localSelectedJournalType,
                        responses,
                        imageInputs,
                        viewModel
                    )
                    createJournalViewModel.initializeQuestionsAndResponses(
                        context,
                        localSelectedJournalType
                    )
                    navController?.popBackStack()
                    keyboardController?.hide()
                    onJournalCreated?.let { it() }
                },
                isSaveDisabled = isSaveDisabled,
                buttonLabel = stringResource(R.string.submit),
                onImageAdd = { inputs -> createJournalViewModel.addImageInputs(context, inputs) },
                currentQuestionIndex = currentQuestionIndex,
                setCurrentQuestionIndex = { createJournalViewModel.setCurrentQuestionIndex(it) },
                maxImageCount = 10 - createJournalViewModel.imageInputs.value.size,
                containerModifier = modifier
            )
        }

        if (isTypeChangeAlertPresented) {
            JournalTypeChangeAlertDialog(
                onDismissRequest = {
                    createJournalViewModel.isTypeChangeAlertPresented.value = false
                },
                onConfirm = {
                    pendingJournalTypeChange?.let { newType ->
                        createJournalViewModel.initializeQuestionsAndResponses(context, newType)
                        createJournalViewModel.localSelectedJournalType.value = newType
                        createJournalViewModel.pendingJournalTypeChange.value = null
                    }
                    createJournalViewModel.isTypeChangeAlertPresented.value = false
                },
                onDismiss = { createJournalViewModel.isTypeChangeAlertPresented.value = false }
            )
        }
    }
}
