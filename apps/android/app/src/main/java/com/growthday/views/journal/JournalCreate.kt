package com.growthday.views.journal

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.res.stringResource
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.navigation.NavController
import com.amplifyframework.datastore.generated.model.JournalType
import com.growthday.R
import com.growthday.models.CreateJournalViewModel
import com.growthday.models.SearchJournalModel
import com.growthday.navigation.LocalSearchJournalViewModelProvider
import com.growthday.utils.formattedAsYYYYMMDD
import java.util.Date

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CreateJournal(
    navController: NavController? = null,
    isPromptSelected: Boolean = true,
    growthLoopStepId: String? = null,
    imageUrl: String? = null,
    onJournalCreated: (() -> Unit)? = null,
    modifier: Modifier? = Modifier,
) {
    val context = LocalContext.current

    val viewModel: SearchJournalModel = LocalSearchJournalViewModelProvider.current
    val createJournalViewModel: CreateJournalViewModel = hiltViewModel()

    LaunchedEffect(Unit) {
        if (growthLoopStepId != null) {
            val growthLoopJournalId =
                "dashboard#${Date().formattedAsYYYYMMDD()}#${growthLoopStepId}"
            viewModel.setParentId(growthLoopJournalId)
            createJournalViewModel.getGrowthLoopPrompt(growthLoopStepId)
        } else {
            createJournalViewModel.loadInitialData(context)
            if (!isPromptSelected) {
                createJournalViewModel.localSelectedJournalType.value = JournalType.CUSTOM
                createJournalViewModel.initializeQuestionsAndResponses(context, JournalType.CUSTOM)
            }
        }
    }

    val localSelectedJournalType = createJournalViewModel.localSelectedJournalType.value
    val currentQuestionIndex = createJournalViewModel.currentQuestionIndex.collectAsState()
    val responses = createJournalViewModel.responses.collectAsState()
    val isTypeChangeAlertPresented = createJournalViewModel.isTypeChangeAlertPresented.value
    val pendingJournalTypeChange = createJournalViewModel.pendingJournalTypeChange.value
    val questions = createJournalViewModel.questions.collectAsState()
    val imageInputs = createJournalViewModel.imageInputs.collectAsState()
    val isSaveEnabled = createJournalViewModel.isSaveEnabled.collectAsState()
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

        if (questions.value.isNotEmpty()) {

            JournalImagePickerRow(
                imageInputs = imageInputs.value,
                onImageDelete = { input -> createJournalViewModel.removeImageInput(context, input) }
            )

            JournalEditor(
                isPromptSelected = isPromptSelected,
                imageUrl = imageUrl,
                questions = questions.value,
                responses = responses.value,
                onTextChanged = { index, newValue ->
                    createJournalViewModel.updateResponse(context, index, newValue)
                },
                onSubmit = {
                    createJournalViewModel.saveJournal(
                        context,
                        localSelectedJournalType,
                        viewModel
                    )
                    createJournalViewModel.initializeQuestionsAndResponses(
                        context,
                        localSelectedJournalType
                    )
                    keyboardController?.hide()
                    navController?.popBackStack()
                    growthLoopStepId?.let {
                        createJournalViewModel.upsertGrowthLoopProgress(it)
                    }
                    onJournalCreated?.let { it() }
                },
                isSaveEnabled = isSaveEnabled.value,
                buttonLabel = stringResource(R.string.submit),
                onImageAdd = { inputs -> createJournalViewModel.addImageInputs(context, inputs) },
                currentQuestionIndex = currentQuestionIndex.value,
                setCurrentQuestionIndex = { createJournalViewModel.setCurrentQuestionIndex(it) },
                maxImageCount = 10 - imageInputs.value.size,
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
