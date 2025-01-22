package com.growthday.views.dashboard

import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material3.Icon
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
import com.growthday.R
import com.growthday.enums.OfferPlacement
import com.growthday.models.state.DashboardCardItemState
import com.growthday.models.state.GrowthLoopState
import com.growthday.models.state.getIndicatorStatusBy
import com.growthday.navigation.LocalLifescoreViewModelProvider
import com.growthday.navigation.LocalSearchJournalViewModelProvider
import com.growthday.screens.dashboardParentId
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.LocalPaywallProviderModel
import com.growthday.views.SkeletonView
import kotlinx.coroutines.flow.map

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun EveningReviewCard(
    cardState: DashboardCardItemState,
    growthLoopState: GrowthLoopState?,
    onSetGrowthLoopStep: (GrowthLoopStep) -> Unit = {},
    isScrollTarget: Boolean
) {
    val bringIntoViewRequester = remember { BringIntoViewRequester() }
    val lifescoresViewModel = LocalLifescoreViewModelProvider.current
    val paywallProvider = LocalPaywallProviderModel.current
    val searchJournalModel = LocalSearchJournalViewModelProvider.current

    LaunchedEffect(Unit) {
        lifescoresViewModel.getDailyLifescores(1)
    }

    Row(
        modifier = Modifier
            .padding(horizontal = 16.dp)
            .bringIntoViewRequester(bringIntoViewRequester)
    ) {
        when (cardState) {
            is DashboardCardItemState.Data -> {
                val systemInDarkTheme = isSystemInDarkTheme()

                val imageResId = if (systemInDarkTheme) {
                    R.drawable.evening_journal_dark
                } else {
                    R.drawable.evening_journal
                }

                LaunchedEffect(isScrollTarget) {
                    if (isScrollTarget) {
                        bringIntoViewRequester.bringIntoView()
                    }
                }

                val parentId = dashboardParentId(cardState.id)

                val assessmentComplete = remember {
                    lifescoresViewModel.dailyLifescores.map {
                        it.any {
                            it.parentId == parentId
                        }
                    }

                }.collectAsState(initial = false)

                val scoreAverage = remember {
                    lifescoresViewModel.dailyLifescores.map {
                        it.firstOrNull {
                            it.parentId == parentId
                        }?.averageScorePercentage
                    }
                }.collectAsState(initial = 0)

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

                StreakIndicator(
                    dots = 10,
                    status = status
                )
                Spacer(modifier = Modifier.padding(horizontal = 4.dp))
                DashboardCardScaffold(
                    imageResId = imageResId,
                    titleResId = R.string.score_your_day,
                    subtitleResId = R.string.score_your_day_capture_gratitude,
                    modifyToDarkMode = systemInDarkTheme,
                    onClick = {
                        paywallProvider.showPaywallForLockedContent(
                            placement = OfferPlacement.LIFESCORES,
                            validEntitlementsClickHandler = {
                                handleClick(
                                    status = status,
                                    assessmentComplete = assessmentComplete.value,
                                    eveningReviewCardData = cardState,
                                    updateGrowthLoopStep = {
                                        onSetGrowthLoopStep(it)
                                    }
                                )
                            },
                            onComplete = { hasPurchased ->
                                if (hasPurchased) {
                                    handleClick(
                                        status = status,
                                        assessmentComplete = assessmentComplete.value,
                                        eveningReviewCardData = cardState,
                                        updateGrowthLoopStep = {
                                            onSetGrowthLoopStep(it)
                                        }
                                    )
                                }
                            }
                        )
                    },
                    footerContent = {
                        if (status == StreakIndicatorStatus.COMPLETE) {
                            scoreAverage.value?.let {
                                Footer(it)
                            }
                        }
                    }
                )
            }

            is DashboardCardItemState.Loading -> {
                SkeletonView(
                    color = Color.Gray.copy(alpha = 0.4f),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(115.dp)
                        .clip(RoundedCornerShape(10.dp))
                )
            }

            else -> {}
        }
    }
}

@Composable
private fun Footer(scoreAverage: Int) {
    Row(
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = stringResource(R.string.dashboard_see_results, scoreAverage),
            style = typography(TextVariant.Caption)
        )
        Spacer(Modifier.padding(horizontal = 2.dp))
        Icon(
            imageVector = Icons.AutoMirrored.Filled.ArrowForward,
            contentDescription = null,
            modifier = Modifier.size(15.dp)
        )
    }
}

private fun handleClick(
    status: StreakIndicatorStatus?,
    assessmentComplete: Boolean,
    eveningReviewCardData: DashboardCardItemState.Data,
    updateGrowthLoopStep: (GrowthLoopStep) -> Unit
) {
    if (status == StreakIndicatorStatus.COMPLETE) {
        updateGrowthLoopStep(
            GrowthLoopStep(
                type = GrowthLoopContentType.EVENING_REVIEW,
                data = eveningReviewCardData
            )
        )
    } else {
        if (assessmentComplete) {
            updateGrowthLoopStep(
                GrowthLoopStep(
                    type = GrowthLoopContentType.EVENING_REVIEW_JOURNAL,
                    data = eveningReviewCardData

                )
            )
        } else {
            updateGrowthLoopStep(
                GrowthLoopStep(
                    type = GrowthLoopContentType.EVENING_REVIEW_ASSESSMENT,
                    data = eveningReviewCardData
                )
            )
        }
    }
}
