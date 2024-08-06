package com.growthday.growthday.views.journal

import android.annotation.SuppressLint
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Snackbar
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import com.amplifyframework.datastore.generated.model.Journal
import com.amplifyframework.datastore.generated.model.JournalImage
import com.growthday.growthday.R
import com.growthday.growthday.models.ImageInput
import com.growthday.growthday.models.SearchJournalModel
import com.growthday.growthday.models.allowedImageCount
import com.growthday.growthday.models.formattedDate
import com.growthday.growthday.models.questions
import kotlinx.coroutines.launch


@SuppressLint("UnusedMaterial3ScaffoldPaddingParameter")
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun JournalUpdate(journal: Journal, viewModel: SearchJournalModel, navController: NavController) {
    val editedResponses = remember { mutableStateListOf(*journal.responses?.toTypedArray() ?: arrayOf()) }
    val focusManager = LocalFocusManager.current
    val keyboardController = LocalSoftwareKeyboardController.current
    val hasChanges by remember { derivedStateOf { journal.responses?.toList() != editedResponses } }
    var currentQuestionIndex by remember { mutableIntStateOf(0) }

    val imageDeletedMessage= stringResource(R.string.image_deleted)
    val imageAddedMessage= stringResource(R.string.image_added)
    val snackbarHostState = remember { SnackbarHostState() }
    val coroutineScope = rememberCoroutineScope()
    Scaffold( snackbarHost = {
        SnackbarHost(
            hostState = snackbarHostState,
            snackbar = { snackbarData ->
                Snackbar(
                    snackbarData = snackbarData,
                )
            }
        )
    }) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.background)
        ) {
            JournalTopAppBar(
                formattedDate = journal.formattedDate,
                onBackClick = {
                    focusManager.clearFocus()
                    keyboardController?.hide()
                    navController.popBackStack()
                },
            )

            if (journal.questions.isNotEmpty()) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                ) {
                    JournalImagePickerRow(
                        imageInputs = journal.images?.map {
                            ImageInput(it.height ?: 150, it.width ?: 150, it.s3Key)
                        } ?: emptyList(),
                        onImageDelete = { input ->
                            focusManager.clearFocus()


                            keyboardController?.hide()
                            handleImageDelete(input, journal, viewModel) {
                                coroutineScope.launch {
                                    snackbarHostState.showSnackbar(imageDeletedMessage)
                                }
                            }
                        }
                    )

                    JournalEditor(
                        questions = journal.questions,
                        responses = editedResponses,
                        onTextChanged = { index, newValue ->
                            editedResponses[index] = newValue
                        },
                        onSubmit = {
                            updateJournal(journal, editedResponses, viewModel)
                            focusManager.clearFocus()
                            keyboardController?.hide()
                            navController.navigate("journals")
                        },
                        isSaveDisabled = !hasChanges,
                        buttonLabel = stringResource(R.string.update),
                        onImageAdd = { images ->
                            focusManager.clearFocus()
                            keyboardController?.hide()
                            handleImageAdd(images, journal, viewModel) {
                                coroutineScope.launch {
                                    snackbarHostState.showSnackbar(imageAddedMessage)
                                }
                            }
                        },
                        currentQuestionIndex = currentQuestionIndex,
                        setCurrentQuestionIndex = { currentQuestionIndex = it },
                        maxImageCount = journal.allowedImageCount
                    )
                }
            }

            Spacer(modifier = Modifier.height(16.dp))


        }
    }
}

private fun handleImageDelete(
    input: ImageInput,
    journal: Journal,
    viewModel: SearchJournalModel,
    onComplete: () -> Unit
) {
    val updatedImages = journal.images?.toMutableList()?.apply {
        removeIf { it.s3Key == input.url }
    } ?: mutableListOf()
    viewModel.updateJournal((journal.copyOfBuilder().images(updatedImages).build()))
    onComplete()
}

private fun handleImageAdd(
    images: List<ImageInput>,
    journal: Journal,
    viewModel: SearchJournalModel,
    onComplete: () -> Unit
) {
    val newJournalImages = images.map { imageInput ->
        JournalImage.builder().s3Key(imageInput.url)
            .height(imageInput.height).width(imageInput.width)
            .build()
    }
    val updatedImages = journal.images?.toMutableList()?.apply {
        addAll(newJournalImages)
    } ?: newJournalImages.toMutableList()
    viewModel.updateJournal((journal.copyOfBuilder().images(updatedImages).build()))
    onComplete()
}

private fun updateJournal(journal: Journal, newResponses: List<String>, viewModel: SearchJournalModel) {
    if (newResponses != journal.responses) {
        viewModel.updateJournal(journal.copyOfBuilder().responses(newResponses).build())
    }
}
