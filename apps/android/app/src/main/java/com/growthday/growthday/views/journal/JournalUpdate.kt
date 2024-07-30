package com.growthday.growthday.views.journal

import android.annotation.SuppressLint
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.remember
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


@SuppressLint("UnusedMaterial3ScaffoldPaddingParameter")
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun JournalUpdate(journal: Journal, viewModel: SearchJournalModel, navController: NavController) {
    val editedResponses = remember { mutableStateListOf(*journal.responses?.toTypedArray() ?: arrayOf()) }
    val focusManager = LocalFocusManager.current
    val keyboardController = LocalSoftwareKeyboardController.current
    val hasChanges by remember { derivedStateOf { journal.responses?.toList() != editedResponses } }
    var currentQuestionIndex by remember { mutableIntStateOf(0) }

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
                    onImageDelete = { input -> handleImageDelete(input, journal, viewModel) }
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
                    onImageAdd = { images -> handleImageAdd(images, journal, viewModel) },
                    currentQuestionIndex = currentQuestionIndex,
                    setCurrentQuestionIndex = { currentQuestionIndex = it },
                    maxImageCount = journal.allowedImageCount
                )
            }
        }

        Spacer(modifier = Modifier.height(16.dp))
    }
}

private fun handleImageDelete(input: ImageInput, journal: Journal,viewModel: SearchJournalModel) {
    val updatedImages = journal.images?.toMutableList()?.apply {
        removeIf { it.s3Key == input.url }
    } ?: mutableListOf()
    viewModel.updateJournal((journal.copyOfBuilder().images(updatedImages).build()))
}

private fun handleImageAdd(images: List<ImageInput>, journal: Journal, viewModel: SearchJournalModel) {
    val newJournalImages = images.map { imageInput ->
        JournalImage.builder().s3Key(imageInput.url)
            .height(imageInput.height).width(imageInput.width)
            .build()
    }
    val updatedImages = journal.images?.toMutableList()?.apply {
        addAll(newJournalImages)
    } ?: newJournalImages.toMutableList()
    viewModel.updateJournal((journal.copyOfBuilder().images(updatedImages).build()))
}

private fun updateJournal(journal: Journal, newResponses: List<String>, viewModel: SearchJournalModel) {
    if (newResponses != journal.responses) {
        viewModel.updateJournal(journal.copyOfBuilder().responses(newResponses).build())
    }
}
