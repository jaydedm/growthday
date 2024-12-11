package com.growthday.views.dashboard

import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.amplifyframework.datastore.generated.model.ItemFrequency
import com.growthday.R
import com.growthday.models.CalendarViewModel
import com.growthday.models.CompletableChecklistItem
import com.growthday.models.LocalCalendarViewModelProvider
import com.growthday.models.state.DashboardCardItemState
import com.growthday.models.state.GrowthLoopState
import com.growthday.models.state.getIndicatorStatusBy
import com.growthday.screens.AddChecklistItemButton
import com.growthday.screens.CheckListItem
import com.growthday.screens.ChecklistItemStyles
import com.growthday.screens.LocalCheckListViewModelProvider
import com.growthday.screens.PlaceholderCheckListItem
import com.growthday.views.SkeletonView
import kotlinx.coroutines.delay
import kotlinx.datetime.LocalDate

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun ChecklistCard(
    cardState: DashboardCardItemState,
    growthLoopState: GrowthLoopState?,
    onSetGrowthLoopStep: (GrowthLoopStep) -> Unit,
    isScrollTarget: Boolean
) {
    val calendarViewModel: CalendarViewModel = viewModel()
    val bringIntoViewRequester = remember { BringIntoViewRequester() }
    Row(
        modifier = Modifier
            .padding(horizontal = 16.dp)
            .bringIntoViewRequester(bringIntoViewRequester)
    ) {
        when (cardState) {
            is DashboardCardItemState.Data -> {

                LaunchedEffect(isScrollTarget) {
                    if (isScrollTarget) {
                        bringIntoViewRequester.bringIntoView()
                    }
                }

                val status = remember(growthLoopState) {
                    growthLoopState?.getIndicatorStatusBy(cardState.id)
                        ?: StreakIndicatorStatus.INCOMPLETE
                }

                StreakIndicator(
                    dots = 26,
                    status = status
                )
                Spacer(modifier = Modifier.padding(horizontal = 4.dp))
                CompositionLocalProvider(
                    LocalCalendarViewModelProvider provides calendarViewModel,
                ) {
                    DashboardCardScaffold(
                        backgroundColor = MaterialTheme.colorScheme.surfaceVariant,
                        titleResId = R.string.todays_checklist,
                        subtitleResId = R.string.create_your_checklist_for_today,
                        onClick = {
                            onSetGrowthLoopStep(
                                GrowthLoopStep(
                                    type = GrowthLoopContentType.CHECKLIST,
                                    data = cardState
                                )
                            )
                        }
                    ) {
                        ChecklistCardContent(cardState)
                    }
                }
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
private fun ChecklistCardContent(
    cardData: DashboardCardItemState.Data
) {
    val calendarViewModel: CalendarViewModel = viewModel()
    val selectedDate by calendarViewModel.selectedDate.collectAsState()
    val checkListViewModel = LocalCheckListViewModelProvider.current
    val checklistItems by checkListViewModel.completableChecklistItems.collectAsState()
    val placeholderItemCount by checkListViewModel.placeholderItemCount.collectAsState()
    var shouldScrollToBottom by remember { mutableStateOf(false) }
    var focusedItemIndex by remember { mutableStateOf<Int?>(null) }
    var previousTotalItemCount by remember { mutableIntStateOf(0) }
    var filteredItems by remember { mutableStateOf(emptyList<CompletableChecklistItem>()) }
    val listState = rememberLazyListState()

    val currentTotalItemCount by remember(
        placeholderItemCount,
        checklistItems
    ) { mutableIntStateOf(checklistItems.filter { it.value.itemCompletion.deleted.not() }.size + placeholderItemCount) }

    LaunchedEffect(placeholderItemCount) {
        // Don't scroll to bottom when an item is deleted
        if (currentTotalItemCount > previousTotalItemCount && shouldScrollToBottom) {
            focusedItemIndex = placeholderItemCount - 1
            delay(500)
            listState.animateScrollToItem(currentTotalItemCount + 1)
        }
        previousTotalItemCount = currentTotalItemCount
        shouldScrollToBottom = false
    }

    LaunchedEffect(checklistItems) {
        filteredItems =
            checklistItems.values.toList().filter { it.itemCompletion.deleted.not() }
    }

    Column(
        verticalArrangement = Arrangement.SpaceEvenly,
        modifier = Modifier
            .fillMaxSize()
    ) {

        val itemStyles = ChecklistItemStyles(
            containerColor = Color.Transparent,
            containerHeight = 50.dp
        )

        Column {
            filteredItems
                .forEach { item ->
                    key(item.checklistItem.id) {
                        val isTodayOrFuture =
                            LocalDate.parse(item.checklistItem.date) <= selectedDate
                        if (isTodayOrFuture || item.checklistItem.frequency == ItemFrequency.NONE) {
                            CheckListItem(
                                item = item,
                                styles = itemStyles,
                                growthLoopStepId = cardData.id,
                                swipeActionsEnabled = false
                            )
                        }
                    }
                }
            repeat(placeholderItemCount) { index ->
                key(index) {
                    PlaceholderCheckListItem(
                        styles = itemStyles,
                        growthLoopStepId = cardData.id,
                        shouldRequestFocus = index == focusedItemIndex,
                    )
                }
            }
        }

        AddChecklistItemButton(
            modifier = Modifier.height(45.dp),
            backgroundColor = Color.Transparent,
            onAddClicked = {
                shouldScrollToBottom = true
                checkListViewModel.incrementNewItemCount()
            }
        )
    }
}
