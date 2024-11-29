package com.growthday.screens

import ToolBar
import android.annotation.SuppressLint
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.stringResource
import com.growthday.R
import com.growthday.models.SearchNoteModel
import com.growthday.navigation.LocalAuthNavController
import com.growthday.views.SkeletonCardView
import com.growthday.views.notes.EmptyState
import com.growthday.views.notes.EntityTypeSelector
import com.growthday.views.notes.LoadingState
import com.growthday.views.notes.NoResultsState
import com.growthday.views.notes.NotesList
import com.growthday.views.notes.SearchBar

@SuppressLint("UnusedMaterial3ScaffoldPaddingParameter")
@Composable
fun NotesScreen(viewModel: SearchNoteModel) {
    val notes by viewModel.notes.collectAsState()
    val isLoading by viewModel.isLoading.collectAsState()
    val showPinned by viewModel.showPinned.collectAsState()
    val query by viewModel.query.collectAsState()
    val navController = LocalAuthNavController.current
    val focusManager = LocalFocusManager.current

    Column(
        modifier = Modifier
            .fillMaxSize()
            .pointerInput(Unit) {
                detectTapGestures(onTap = {
                    focusManager.clearFocus()
                })
            },
    ) {
        ToolBar(
            title = stringResource(R.string.notes),
            isVisible = true,
            onBackClick = { navController.popBackStack() }
        )
        SearchBar(viewModel = viewModel)
        EntityTypeSelector(viewModel = viewModel, onClick = { focusManager.clearFocus() })
        if (notes.isEmpty() && !isLoading && query.isEmpty() && !showPinned) {
            EmptyState()
        } else {
            if (isLoading && notes.isEmpty()) {
                LoadingState()
            } else if (notes.isEmpty()) {
                NoResultsState(query = query)
            } else {
                NotesList(viewModel = viewModel)
                if (isLoading && notes.isNotEmpty()) {
                    SkeletonCardView()
                }
            }
        }
    }
}
