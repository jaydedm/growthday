package com.growthday.views.dashboard

import androidx.compose.runtime.Composable
import com.growthday.views.journal.CreateJournal

@Composable
fun MindsetJournalCreateSheet(
    growthLoopStep: GrowthLoopStep,
    onClose: () -> Unit
) {
    CreateJournal(
        isPromptSelected = false,
        growthLoopStep = growthLoopStep,
        onBackNav = {}, // Handled in the top bar passed in below
        onJournalCreated = {
            onClose()
        },
        topBar = {
            GrowthLoopSheetTopBar(onClose)
        }
    )
}
