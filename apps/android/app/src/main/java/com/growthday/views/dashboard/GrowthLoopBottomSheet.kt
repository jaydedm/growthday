package com.growthday.views.dashboard

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.models.state.DashboardCardItemState
import com.growthday.views.journal.CreateJournal
import com.growthday.views.journal.EveningReviewTopBar

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun GrowthLoopBottomSheet(
    step: GrowthLoopStep?,
    onClose: () -> Unit = {},
    updateStep: (GrowthLoopStep) -> Unit = {}
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    step?.let {
        ModalBottomSheet(
            onDismissRequest = {
                onClose()
            },
            sheetState = sheetState
        ) {
            Content(
                step = it,
                onClose = onClose,
                updateStep = updateStep
            )
        }
    }
}

@Composable
private fun Content(
    step: GrowthLoopStep,
    onClose: () -> Unit = {},
    updateStep: (GrowthLoopStep) -> Unit = {}
) {
    when (step.type) {
        GrowthLoopContentType.MINDSET_JOURNAL_CREATE -> {
            MindsetJournalCreateSheet(
                growthLoopStep = step,
                onClose = {
                    onClose()
                }
            )
        }

        GrowthLoopContentType.MINDSET_JOURNAL_UPDATE -> {
            MindsetJournalUpdateSheet(
                step = step,
                onClose = {
                    onClose()
                }
            )
        }

        GrowthLoopContentType.CHECKLIST -> {
            ChecklistSheet(
                growthLoopStepId = step.data.id,
                onClose = {
                    onClose()
                }
            )
        }

        GrowthLoopContentType.EVENING_REVIEW_ASSESSMENT -> {
            EveningReviewAssessmentSheet(
                growthLoopStep = step,
                onNextSheet = {
                    updateStep(it)
                },
                onClose = {
                    onClose()
                }
            )
        }

        GrowthLoopContentType.EVENING_REVIEW_JOURNAL -> {
            CreateJournal(
                growthLoopStep = step,
                onBackNav = { onClose() },
                onJournalCreated = { onClose() },
                isPromptSelected = false,
                topBar = {
                    EveningReviewTopBar(
                        onBackTap = {
                            onClose()
                        }
                    )
                }
            )
        }

        GrowthLoopContentType.EVENING_REVIEW -> {
            EveningReviewSheet(
                step = step,
                onClose = {
                    onClose()
                }
            )
        }

        else -> {}
    }
}

@Composable
fun GrowthLoopSheetTopBar(onClose: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .height(40.dp),
        horizontalArrangement = Arrangement.Start,
        verticalAlignment = Alignment.CenterVertically
    ) {
        IconButton(
            onClick = {
                onClose()
            }
        ) {
            Icon(
                imageVector = Icons.Default.Close,
                tint = MaterialTheme.colorScheme.tertiary,
                contentDescription = stringResource(R.string.back_nav_content_desc),
                modifier = Modifier.size(24.dp)
            )
        }
        Spacer(modifier = Modifier.size(24.dp))
    }
}


enum class GrowthLoopContentType {
    MINDSET_JOURNAL_CREATE,
    MINDSET_JOURNAL_UPDATE,
    CHECKLIST,
    EVENING_REVIEW_JOURNAL,
    EVENING_REVIEW_ASSESSMENT,
    EVENING_REVIEW
}

data class GrowthLoopStep(
    val data: DashboardCardItemState.Data,
    val type: GrowthLoopContentType,
)
