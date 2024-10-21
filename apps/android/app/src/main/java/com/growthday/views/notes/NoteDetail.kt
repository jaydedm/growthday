package com.growthday.ui

import RichTextEditor
import ToolBar
import android.annotation.SuppressLint
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material.icons.filled.PushPin
import androidx.compose.material.icons.outlined.PushPin
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import com.amplifyframework.datastore.generated.model.Note
import com.amplifyframework.datastore.generated.model.NotePinnedState
import com.growthday.R
import com.growthday.models.SearchNoteModel
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonType
import com.growthday.views.notes.NoteEntityCard

@SuppressLint("UnusedMaterial3ScaffoldPaddingParameter")
@Composable
fun NoteDetailScreen(note: Note, viewModel: SearchNoteModel, navController: NavController) {
    var showActionSheet by remember { mutableStateOf(false) }
    var content by remember { mutableStateOf(note.content) }
    val keyboardController = LocalSoftwareKeyboardController.current


    Column(
        modifier = Modifier
            .fillMaxSize(),
        verticalArrangement = Arrangement.Top,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        ToolBar(
            title = stringResource(R.string.notes),
            isVisible = true,
            onBackClick = {
                keyboardController?.hide()
                navController.popBackStack()
            },
            actions = {
                IconButton(onClick = { togglePin(note, viewModel) }) {
                    Icon(
                        imageVector = (if (note.pinnedState == NotePinnedState.PINNED) {
                            Icons.Filled.PushPin
                        } else {
                            Icons.Outlined.PushPin
                        }),
                        contentDescription = "Filter",
                        modifier = Modifier
                            .size(24.dp)
                            .rotate(45F),

                        )
                }
                IconButton(onClick = { showActionSheet = true }) {
                    Icon(
                        imageVector = Icons.Default.MoreVert,
                        contentDescription = stringResource(R.string.more)
                    )
                }
            },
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

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.End
            ) {
                Button(
                    modifier = Modifier
                        .padding(horizontal = 12.dp, vertical = 4.dp)
                        .height(34.dp),
                    type = ButtonType.Primary,
                    enabled = content.isNotEmpty() && content != note.content,
                    onClick = {
                        keyboardController?.hide()
                        updateContent(content, note, viewModel)
                    }
                ) {
                    Text(
                        text = stringResource(R.string.submit),
                        style = typography(TextVariant.Caption)
                    )
                }
            }
            RichTextEditor(
                initialText = content,
                modifier = Modifier
                    .consumeWindowInsets(PaddingValues(bottom = (120).dp))
                    .imePadding()
                    .fillMaxSize(),
                onTextChanged = {
                    content = it
                }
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
    val pinnedState = when (note.pinnedState) {
        NotePinnedState.PINNED -> NotePinnedState.UNPINNED
        NotePinnedState.UNPINNED -> NotePinnedState.PINNED
    }
    viewModel.updateNote(note.copyOfBuilder().pinnedState(pinnedState).build())
}

private fun deleteNote(note: Note, viewModel: SearchNoteModel, navController: NavController) {
    viewModel.deleteNote(note)
    navController.popBackStack()
}
