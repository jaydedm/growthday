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
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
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
    val bringIntoViewRequester = remember { BringIntoViewRequester() }
    val searchJournalModel = LocalSearchJournalViewModelProvider.current

    when (cardState) {
        is DashboardCardItemState.Data -> {
            val systemInDarkTheme = isSystemInDarkTheme()

            val imageResId = if (systemInDarkTheme) {
                R.drawable.journal_dark
            } else {
                R.drawable.journal
            }

            LaunchedEffect(isScrollTarget) {
                if (isScrollTarget) {
                    bringIntoViewRequester.bringIntoView()
                }
            }
            val growthLoopJournalId = dashboardParentId(cardState.id)

            val status = remember(growthLoopState) {
                growthLoopState?.getIndicatorStatusBy(cardState.id)
                    ?: StreakIndicatorStatus.INCOMPLETE
            }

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

            val subtitleResId = if (status == StreakIndicatorStatus.COMPLETE) {
                R.string.off_to_a_great_start
            } else {
                R.string.fill_out_todays_prompt
            }

            val sheetType = if (status == StreakIndicatorStatus.COMPLETE) {
                GrowthLoopContentType.MINDSET_JOURNAL_UPDATE
            } else {
                GrowthLoopContentType.MINDSET_JOURNAL_CREATE
            }

            Row(
                modifier = Modifier
                    .padding(horizontal = 16.dp)
                    .bringIntoViewRequester(bringIntoViewRequester)
            ) {
                StreakIndicator(
                    dots = 10,
                    status = status
                )
                Spacer(modifier = Modifier.padding(horizontal = 4.dp))

                DashboardCardScaffold(
                    titleResId = R.string.todays_mindset,
                    imageResId = imageResId,
                    subtitleResId = subtitleResId,
                    modifyToDarkMode = systemInDarkTheme,
                    onClick = {
                        onSetGrowthLoopStep(
                            GrowthLoopStep(
                                type = sheetType,
                                data = cardState
                            )
                        )
                    }
                ) {
                    journal?.responses?.firstOrNull()?.let {
                        JournalPreview(it)
                    }
                }
            }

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
