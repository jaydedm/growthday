package com.growthday.screens

import android.net.Uri
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import com.growthday.R
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.LocalSearchJournalViewModelProvider
import com.growthday.navigation.Screen
import com.growthday.views.journal.JournalCard

@Composable
fun JournalTask(
    taskId: String,
    parentId: String,
    isReadOnly: Boolean,
    isEnabled: Boolean,
    onJournalCreated: (String) -> Unit,
) {
    val navController = LocalAuthNavController.current
    val viewModel = LocalSearchJournalViewModelProvider.current
    val journals by viewModel.journals.collectAsState()
    val isCreated by viewModel.isCreated.collectAsState()
    val isDeleted by viewModel.isDeleted.collectAsState()
    val shouldOpenUpdate by viewModel.shouldOpenUpdate.collectAsState()

    LaunchedEffect(parentId) {
        viewModel.setParentId(parentId)
    }

    LaunchedEffect(shouldOpenUpdate) {
        shouldOpenUpdate?.let {
            viewModel.shouldOpenUpdate(null)
            navController.navigate(
                Screen.ChallengeJournalUpdate.createRoute(
                    mapOf("journalId" to it)
                )
            )
        }
    }

    LaunchedEffect(isCreated) {
        if (isCreated) {
            viewModel.cleanIsCreated()
            viewModel.setParentId(parentId)
            viewModel.loadMoreJournals()
            onJournalCreated(taskId)
        }
    }

    LaunchedEffect(isDeleted) {
        if (isDeleted) {
            viewModel.cleanIsDeleted()
        }
    }

    Column(
        modifier = Modifier.fillMaxWidth()
    ) {
        val taskJournals = journals.filter { it.parentId == parentId }
        if (taskJournals.isNotEmpty()) {
            LazyRow(
                modifier = Modifier.fillMaxWidth()
            ) {
                items(taskJournals) { journal ->
                    JournalCard(
                        journal = journal,
                        isFromChallenge = true,
                        showTypeChip = false,
                        onJournalClick = {
                            navController.navigate(
                                Screen.ChallengeJournalDetails.createRoute(
                                    mapOf("journalId" to journal.id)
                                )
                            )
                        }
                    )
                }
            }
        }

        if (!isReadOnly) {
            Button(
                onClick = {
                    if (isEnabled) {
                        navController.navigate(
                            Screen.ChallengeJournalCreate.createRoute(
                                mapOf("parentId" to Uri.encode(parentId))
                            )
                        )
                    }
                },
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(text = stringResource(R.string.write_journal_entry))
            }
        }
    }
}
