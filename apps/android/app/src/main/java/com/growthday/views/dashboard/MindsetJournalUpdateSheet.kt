package com.growthday.views.dashboard

import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.remember
import com.growthday.navigation.LocalSearchJournalViewModelProvider
import com.growthday.screens.dashboardParentId
import com.growthday.views.journal.JournalUpdate
import kotlinx.coroutines.flow.map

@Composable
fun MindsetJournalUpdateSheet(
    step: GrowthLoopStep,
    onClose: () -> Unit
) {
    val parentId = dashboardParentId(step.data.id)
    val searchJournalModel = LocalSearchJournalViewModelProvider.current

    val journal = remember {
        searchJournalModel.journals.map {
            it.find { it.parentId == parentId }
        }
    }.collectAsState(initial = null)

    journal.value?.let { journal ->
        JournalUpdate(
            journalId = journal.id,
            growthLoopStep = step,
            onBackPress = onClose,
            onChangesSubmitted = onClose,
            onChangesAbandoned = onClose
        )
    }
}
