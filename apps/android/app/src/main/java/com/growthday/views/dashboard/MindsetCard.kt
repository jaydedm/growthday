package com.growthday.views.dashboard

import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.Journal
import com.growthday.R
import com.growthday.models.state.DashboardCardItemState
import com.growthday.models.state.GrowthLoopState
import com.growthday.models.state.getIndicatorStatusBy
import com.growthday.navigation.LocalSearchJournalViewModelProvider
import com.growthday.screens.dashboardParentId
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.SkeletonView
import dev.jeziellago.compose.markdowntext.MarkdownText
import kotlinx.coroutines.flow.map


@OptIn(ExperimentalFoundationApi::class)
@Composable
fun MindsetCard(
    cardState: DashboardCardItemState,
    growthLoopState: GrowthLoopState?,
    onSetGrowthLoopStep: (GrowthLoopStep) -> Unit,
    isScrollTarget: Boolean
) {
    val searchJournalModel = LocalSearchJournalViewModelProvider.current

    when (cardState) {
        is DashboardCardItemState.Data -> {
            val growthLoopJournalId = dashboardParentId(cardState.id)

            val journal by remember {
                searchJournalModel.journals.map {
                    it.firstOrNull {
                        it.parentId == growthLoopJournalId
                    }
                }
            }.collectAsState(null)

            if (journal == null) {
                searchJournalModel.searchJournals()
            }

            Content(
                cardData = cardState,
                growthLoopState = growthLoopState,
                journal = journal,
                isScrollTarget = isScrollTarget,
                onSetGrowthLoopStep = onSetGrowthLoopStep
            )
        }

        is DashboardCardItemState.Loading -> {
            SkeletonView(
                color = Color.Gray.copy(alpha = 0.4f),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp)
                    .height(115.dp)
                    .clip(RoundedCornerShape(10.dp))
            )
        }

        else -> {}
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun Content(
    cardData: DashboardCardItemState.Data,
    growthLoopState: GrowthLoopState?,
    journal: Journal?,
    isScrollTarget: Boolean,
    onSetGrowthLoopStep: (GrowthLoopStep) -> Unit,
) {
    val bringIntoViewRequester = remember { BringIntoViewRequester() }

    val systemInDarkTheme = isSystemInDarkTheme()

    var completionStatus by remember { mutableStateOf(StreakIndicatorStatus.INCOMPLETE) }

    val imageResId = if (systemInDarkTheme) {
        R.drawable.journal_dark
    } else {
        R.drawable.journal
    }

    val subtitleResId = if (completionStatus == StreakIndicatorStatus.COMPLETE) {
        R.string.off_to_a_great_start
    } else {
        R.string.fill_out_todays_prompt
    }

    LaunchedEffect(isScrollTarget) {
        if (isScrollTarget) {
            bringIntoViewRequester.bringIntoView()
        }
    }

    LaunchedEffect(growthLoopState) {
        growthLoopState?.getIndicatorStatusBy(cardData.id)?.let {
            completionStatus = it
        }
    }

    fun handleClick() {
        val sheetType = if (completionStatus == StreakIndicatorStatus.COMPLETE) {
            GrowthLoopContentType.MINDSET_JOURNAL_UPDATE
        } else {
            GrowthLoopContentType.MINDSET_JOURNAL_CREATE
        }
        onSetGrowthLoopStep(
            GrowthLoopStep(
                type = sheetType,
                data = cardData
            )
        )
    }

    Row(
        modifier = Modifier
            .padding(horizontal = 16.dp)
            .bringIntoViewRequester(bringIntoViewRequester)
    ) {
        StreakIndicator(
            dots = 10,
            status = completionStatus
        )
        Spacer(modifier = Modifier.padding(horizontal = 4.dp))

        DashboardCardScaffold(
            titleResId = R.string.todays_mindset,
            imageResId = imageResId,
            subtitleResId = subtitleResId,
            modifyToDarkMode = systemInDarkTheme,
            onClick = {
                handleClick()
            }
        ) {
            journal?.responses?.firstOrNull()?.let {
                JournalPreview(it)
            }
        }
    }
}

@Composable
private fun JournalPreview(response: String) {
    Spacer(modifier = Modifier.padding(top = 16.dp))
    MarkdownText(
        markdown = response,
        maxLines = 2,
        truncateOnTextOverflow = true,
        linkColor = MaterialTheme.colorScheme.onSecondary,
        style = typography(TextVariant.Caption).copy(textAlign = TextAlign.Center),
        modifier = Modifier
            .background(Color.White.copy(alpha = 0.2f))
            .fillMaxWidth()
            .padding(vertical = 14.dp)
    )
}
