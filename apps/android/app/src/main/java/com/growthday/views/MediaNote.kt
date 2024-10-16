package com.growthday.views

import RichTextEditor
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.NoteParentType
import com.growthday.R
import com.growthday.models.NoteViewModel
import com.growthday.utils.useDebounce

@Composable
fun MediaNote(
    parentId: String,
    parentType: NoteParentType,
    entityType: EntityType?,
) {
    // Create a new instance of NoteViewModel when the entityId changes
    val viewModel: NoteViewModel = viewModel(key = parentId) { NoteViewModel() }

    // Collect the state of note content, loading, and saving from the ViewModel
    val noteContent by viewModel.noteContent.collectAsState()
    val isLoading by viewModel.isLoading.collectAsState()

    // Load note content when the entityId changes
    LaunchedEffect(parentId) {
        viewModel.loadNoteContent(parentId)
    }

    // Debounce the note content changes to avoid frequent save operations
    val debouncedNoteContent = noteContent.useDebounce(1000L) {
        viewModel.saveNote(parentId, parentType, entityType)
    }
    val secondaryColor = remember { Color.Gray.copy(alpha = 0.3f) }

    // Main UI layout
    Column {
        if (isLoading) {
            // Display a loading indicator while the note is being loaded
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 20.dp)
            ) {

                SkeletonView(
                    color = secondaryColor,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(12.dp)
                        .clip(RoundedCornerShape(4.dp))
                )
            }
        } else {
            // Display the note content for editing
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .fillMaxHeight()
            ) {
                // Placeholder text when the note content is empty
                if (noteContent.isEmpty()) {
                    Text(
                        text = stringResource(R.string.notes_placeholder),
                        color = MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.padding(12.dp)
                    )
                }

                RichTextEditor(
                    initialText = noteContent,
                    modifier = Modifier
                        .fillMaxWidth()
                        .fillMaxHeight()
                        .padding(bottom = 0.dp, start = 12.dp)
                        .imePadding()
                        .navigationBarsPadding(),
                    onTextChanged = {
                        // Update the note content in the ViewModel and trigger the debounce effect
                        viewModel.updateNoteContent(it)
                        debouncedNoteContent
                    }
                )
            }
        }
    }
}
