package com.growthday.views.notes

import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import com.google.accompanist.swiperefresh.SwipeRefresh
import com.google.accompanist.swiperefresh.rememberSwipeRefreshState
import com.growthday.models.SearchNoteModel
import com.growthday.ui.NoteCard

@Composable
fun NotesList(viewModel: SearchNoteModel) {
    val notes by viewModel.notes.collectAsState()
    val isRefreshing by viewModel.isLoading.collectAsState()

    SwipeRefresh(
        state = rememberSwipeRefreshState(isRefreshing),
        onRefresh = { viewModel.search() }
    ) {
        LazyColumn {
            items(notes) { note ->
                NoteCard(note = note)
                LaunchedEffect(note.parentId) {
                    if (note.parentId == notes.lastOrNull()?.parentId) {
                        viewModel.loadMoreNotes()
                    }
                }
            }
        }
    }
}
