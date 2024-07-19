package com.growthday.growthday.ui

import android.annotation.SuppressLint
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material.icons.filled.PushPin
import androidx.compose.material.icons.outlined.PushPin
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import com.amplifyframework.datastore.generated.model.Note
import com.growthday.growthday.R
import com.growthday.growthday.models.SearchNoteModel
import com.growthday.growthday.utils.useDebounce
import com.growthday.growthday.views.notes.NoteEntityCard

@SuppressLint("UnusedMaterial3ScaffoldPaddingParameter")
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NoteDetailScreen(note: Note, viewModel: SearchNoteModel, navController: NavController) {
    var showActionSheet by remember { mutableStateOf(false) }
    var content by remember { mutableStateOf(note.content) }
    val focusManager = LocalFocusManager.current
    val keyboardController = LocalSoftwareKeyboardController.current


    // Use debounce to update the note content
    content.useDebounce(delayMillis = 300L) { newValue ->
        updateContent(newValue, note, viewModel)
    }

    Column(
        modifier = Modifier
            .fillMaxSize(),
        verticalArrangement = Arrangement.Top,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        TopAppBar(
            title = { Text("Note") },
            navigationIcon = {
                IconButton(onClick = { navController.popBackStack() }) {
                    Icon(imageVector = Icons.Default.ArrowBack, contentDescription = null)
                }
            },
            actions = {
                IconButton(onClick = { togglePin(note, viewModel) }) {
                    Icon(
                        imageVector = ( if (note.pinned) Icons.Filled.PushPin else  Icons.Outlined.PushPin),
                        contentDescription = "Filter",
                        modifier = Modifier.size(24.dp).rotate(45F),

                        )
                }
                IconButton(onClick = { showActionSheet = true }) {
                    Icon(imageVector = Icons.Default.MoreVert, contentDescription = "More")
                }
            },
            windowInsets = WindowInsets(top = 0, bottom = 0),
        )
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.Top,
            horizontalAlignment = Alignment.Start
        ) {
            NoteEntityCard(
                note = note,
                showPin = false,
                showChevron = false,
            )

            BasicTextField(
                value = content,
                onValueChange = { content = it },
                keyboardOptions = KeyboardOptions.Default.copy(
                    imeAction = ImeAction.Done
                ),
                keyboardActions = KeyboardActions(
                    onDone = {
                        focusManager.clearFocus()
                        keyboardController?.hide()
                    }
                ),
                modifier = Modifier
                    .fillMaxSize()
                    .weight(1f)
                    .padding(top = 8.dp)
            )

            if (content.isEmpty()) {
                Text(
                    text = stringResource(R.string.notes_placeholder),
                    modifier = Modifier
                        .padding(10.dp)
                        .alpha(0.3f)
                )
            }
        }
    }


    if (showActionSheet) {
        AlertDialog(
            onDismissRequest = { showActionSheet = false },
            text = { Text(stringResource(R.string.delete_note)) },
            confirmButton = {
                TextButton(onClick = {
                    deleteNote(note, viewModel, navController)
                    showActionSheet = false
                }) {
                    Text(stringResource(R.string.delete), color = Color.Red)
                }
            },
            dismissButton = {
                TextButton(onClick = {
                    showActionSheet = false
                }) {
                    Text(stringResource(R.string.cancel))
                }

            }
        )
    }
}

private fun updateContent(newValue: String, note: Note, viewModel: SearchNoteModel) {
    val trimmedNewValue = newValue.trim()
    val trimmedOldValue = note.content.trim()

    if (trimmedNewValue != trimmedOldValue) {

        viewModel.updateNote(note.copyOfBuilder().content(newValue).build())
    }
}

private fun togglePin(note: Note, viewModel: SearchNoteModel) {
    viewModel.updateNote(note.copyOfBuilder().pinned(!note.pinned).build())
}

private fun deleteNote(note: Note, viewModel: SearchNoteModel, navController: NavController) {
    viewModel.deleteNote(note)
    navController.popBackStack()
}
