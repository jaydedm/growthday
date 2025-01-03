package com.growthday.views.journal

import android.annotation.SuppressLint
import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonColors
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Snackbar
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import com.amplifyframework.datastore.generated.model.Journal
import com.amplifyframework.datastore.generated.model.JournalImage
import com.growthday.R
import com.growthday.models.ImageInput
import com.growthday.models.SearchJournalModel
import com.growthday.models.allowedImageCount
import com.growthday.models.formattedDate
import com.growthday.models.questions
import com.growthday.navigation.LocalSearchJournalViewModelProvider
import com.growthday.services.datastore.createJournalKey
import com.growthday.services.datastore.journalDataStore
import com.growthday.services.datastore.readFromJournalDataStore
import com.growthday.services.datastore.saveToJournalDataStore
import com.growthday.styles.Error400
import com.growthday.utils.HideMiniPlayer
import com.growthday.views.dashboard.GrowthLoopStep
import kotlinx.coroutines.launch


@SuppressLint("UnusedMaterial3ScaffoldPaddingParameter")
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun JournalUpdate(
    journalId: String,
    isFromChallenge: Boolean = false,
    onChangesAbandoned: () -> Unit,
    onBackPress: () -> Unit,
    onChangesSubmitted: () -> Unit,
    growthLoopStep: GrowthLoopStep? = null,
) {
    val viewModel: SearchJournalModel = LocalSearchJournalViewModelProvider.current
    var label by remember { mutableStateOf("") }
    val context = LocalContext.current
    val coroutineScope = rememberCoroutineScope()
    val focusManager = LocalFocusManager.current
    val keyboardController = LocalSoftwareKeyboardController.current
    var savedDraft by remember { mutableStateOf<List<String>?>(null) }
    val journal = viewModel.journals.value.find { it.id == journalId } ?: return
    val editedResponses = remember {
        mutableStateListOf(*journal.responses?.toTypedArray() ?: arrayOf())
    }
    var isUnsavedChangeModalPresented by remember { mutableStateOf(false) }

    val imageDeletedMessage = stringResource(R.string.image_deleted)
    val imageAddedMessage = stringResource(R.string.image_added)
    val snackbarHostState = remember { SnackbarHostState() }
    val localStorageKey = createJournalKey(journal.id)

    HideMiniPlayer()

    LaunchedEffect(Unit) {
        savedDraft =
            readFromJournalDataStore(context, localStorageKey, Array<String>::class.java)?.toList()
        if (savedDraft != null && savedDraft != journal.responses?.toList()) {
            editedResponses.clear()
            editedResponses.addAll(savedDraft!!)
        }
        growthLoopStep?.data?.id?.let {
            viewModel.getGrowthLoopPrompt(it)?.let { prompt ->
                label = prompt
            }
        }
    }

    val hasChanges by remember { derivedStateOf { journal.responses?.toList() != editedResponses } }
    var currentQuestionIndex by remember { mutableIntStateOf(0) }

    Scaffold(
        snackbarHost = {
            SnackbarHost(
                hostState = snackbarHostState,
                snackbar = { snackbarData ->
                    Snackbar(
                        snackbarData = snackbarData,
                    )
                }
            )
        }
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.background)
                .then(
                    if (isFromChallenge) {
                        Modifier.imePadding()
                    } else {
                        Modifier
                    }
                )
        ) {
            JournalTopAppBar(
                title = journal.formattedDate,
                onBackClick = {
                    focusManager.clearFocus()
                    keyboardController?.hide()
                    if (hasChanges) {
                        isUnsavedChangeModalPresented = true
                    } else {
                        onBackPress()
                    }
                },
            )

            if (isUnsavedChangeModalPresented) {
                AlertDialog(
                    onDismissRequest = {
                        isUnsavedChangeModalPresented = false
                    },
                    title = {
                        Text(text = stringResource(R.string.unsaved_change))
                    },
                    text = {
                        Text(stringResource(R.string.discard_changes_title))
                    },
                    confirmButton = {
                        Button(
                            colors = ButtonColors(
                                contentColor = MaterialTheme.colorScheme.onPrimary,
                                containerColor = Error400,
                                disabledContainerColor = MaterialTheme.colorScheme.surfaceDim,
                                disabledContentColor = MaterialTheme.colorScheme.onPrimary,
                            ),
                            onClick = {
                                coroutineScope.launch {
                                    clearDataStore(context, localStorageKey)
                                }
                                isUnsavedChangeModalPresented = false
                                onChangesAbandoned()
                            }) {
                            Text(
                                stringResource(R.string.discard_changes),
                                style = MaterialTheme.typography.bodySmall,
                            )
                        }

                    },
                    dismissButton = {
                        TextButton(
                            onClick = {
                                isUnsavedChangeModalPresented = false
                            }
                        ) {
                            Text(
                                stringResource(R.string.keep_editing),
                                style = MaterialTheme.typography.bodySmall,
                            )
                        }
                    }
                )
            }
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
                        questions = if (growthLoopStep?.data?.id != null) listOf(label) else journal.questions,
                        imageUrl = growthLoopStep?.data?.image?.url,
                        responses = editedResponses,
                        onTextChanged = { index, newValue ->
                            editedResponses[index] = newValue
                            coroutineScope.launch {
                                saveToJournalDataStore(
                                    context,
                                    localStorageKey,
                                    editedResponses.toList()
                                )
                            }
                        },
                        onSubmit = {
                            updateJournal(journal, editedResponses, viewModel)
                            focusManager.clearFocus()
                            keyboardController?.hide()
                            if (isFromChallenge) {
                                onBackPress()
                            } else {
                                onChangesSubmitted()
                            }
                            coroutineScope.launch {
                                clearDataStore(context, localStorageKey)
                            }
                        },
                        isSaveEnabled = hasChanges,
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

suspend fun clearDataStore(context: Context, key: Preferences.Key<String>) {
    context.journalDataStore.edit { preferences ->
        preferences.remove(key)
    }
}

private fun handleImageDelete(
    input: ImageInput,
    journal: Journal,
    viewModel: SearchJournalModel,
    onComplete: () -> Unit,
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
    onComplete: () -> Unit,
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

private fun updateJournal(
    journal: Journal,
    newResponses: List<String>,
    viewModel: SearchJournalModel,
) {
    if (newResponses != journal.responses) {
        viewModel.updateJournal(journal.copyOfBuilder().responses(newResponses).build())
    }
}
