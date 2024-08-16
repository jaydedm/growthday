package com.growthday.screens

import LocalYouScreenNavController
import ToolBar
import androidx.compose.animation.core.exponentialDecay
import androidx.compose.animation.core.tween
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.AnchoredDraggableState
import androidx.compose.foundation.gestures.DraggableAnchors
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.anchoredDraggable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ListItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.RectangleShape
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.amplifyframework.datastore.generated.model.ChecklistItem
import com.amplifyframework.datastore.generated.model.ItemFrequency
import com.growthday.models.CalendarViewModel
import com.growthday.models.CompletableChecklistItem
import com.growthday.models.LocalCalendarViewModelProvider
import com.growthday.styles.Neutral100
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.WeeklyCalendarView
import kotlinx.coroutines.launch
import kotlinx.datetime.LocalDate
import kotlin.math.roundToInt
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.ListItemColors
import androidx.compose.material3.ListItemDefaults
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import com.growthday.R
import com.growthday.models.ChecklistViewModel

@Composable
fun CheckListScreen() {
    val calendarViewModel: CalendarViewModel = viewModel()
    val checkListViewModel: ChecklistViewModel = viewModel()
    val selectedDate by calendarViewModel.selectedDate.collectAsState()
    val navController = LocalYouScreenNavController.current
    val checklistItems by checkListViewModel.completableChecklistItems.collectAsState()

    LaunchedEffect(selectedDate) {
        checkListViewModel.setDate(selectedDate)
    }

    CompositionLocalProvider(
        LocalCalendarViewModelProvider provides calendarViewModel,
        LocalCheckListViewModelProvider provides checkListViewModel
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            ToolBar(
                title = stringResource(R.string.checklists),
                isVisible = true,
                onBackClick = { navController.popBackStack() }
            )
            WeeklyCalendarView()
            CheckListContent(checklistItems.values.toList(), selectedDate)
        }
    }
}

@Composable
private fun CheckListContent(
    checklistItems: List<CompletableChecklistItem>,
    selectedDate: LocalDate
) {
    val checklistViewModel = LocalCheckListViewModelProvider.current
    val placeholderItemCount by checklistViewModel.placeholderItemCount.collectAsState()
    val isLoading by checklistViewModel.isLoading.collectAsState()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 12.dp, vertical = 12.dp)
    ) {
        if (isLoading) {
            CircularProgressIndicator(
                modifier = Modifier
                    .weight(1f)
                    .align(Alignment.CenterHorizontally)
            )
        } else {
            LazyColumn(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
            ) {
                items(checklistItems, key = { it.checklistItem.id }) { item ->
                    CheckListItem(item)
                }
                if (selectedDate >= CalendarViewModel.currentDate) {
                    items(placeholderItemCount) {
                        PlaceholderCheckListItem()
                    }
                }
            }
            if (selectedDate >= CalendarViewModel.currentDate) {
                AddChecklistItemButton()
            }
        }
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun CheckListItem(item: CompletableChecklistItem) {
    if (item.itemCompletion.deleted) return
    val scope = rememberCoroutineScope()
    val density = LocalDensity.current
    val calendarViewModel = LocalCalendarViewModelProvider.current
    val checklistViewModel = LocalCheckListViewModelProvider.current
    val currentDate = CalendarViewModel.currentDate
    val selectedDate by calendarViewModel.selectedDate.collectAsState()
    var completed by remember { mutableStateOf(item.itemCompletion.completed) }
    val buttonsContainerWidth = 320.dp
    val buttonsContainerWidthPx = with(density) { buttonsContainerWidth.toPx() }
    val draggableState = rememberChecklistItemDraggableState(buttonsContainerWidthPx)

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RectangleShape)
    ) {
        ActionButtons(
            item = item.checklistItem,
            selectedDate = selectedDate,
            currentDate = currentDate,
            modifier = Modifier
                .align(Alignment.CenterEnd)
                .width(buttonsContainerWidth)
                .fillMaxHeight()
                .offset {
                    IntOffset(
                        x = (buttonsContainerWidthPx + draggableState.offset).roundToInt(),
                        y = 0
                    )
                }
        )

        ListItem(
            colors = ListItemDefaults.colors(
                containerColor = MaterialTheme.colorScheme.background,
            ),
            leadingContent = {
                Checkbox(
                    checked = completed,
                    enabled = selectedDate == currentDate,
                    onCheckedChange = { newValue ->
                        completed = newValue
                        scope.launch {
                            checklistViewModel.setItemCompleted(
                                item.checklistItem.id,
                                newValue
                            )
                        }
                    }
                )
            },
            trailingContent = {
                if (item.checklistItem.frequency != ItemFrequency.NONE && item.checklistItem.endDate == null) {
                    Icon(painterResource(R.drawable.repeat), stringResource(R.string.repeat_item))
                }
            },
            headlineContent = {
                Text(
                    text = item.checklistItem.title,
                    style = typography(textVariant = TextVariant.Body),
                )
            },
            modifier = Modifier
                .offset { IntOffset(draggableState.offset.roundToInt(), 0) }
                .anchoredDraggable(draggableState, Orientation.Horizontal)
                .fillMaxWidth(),
        )
    }
}

@Composable
private fun PlaceholderCheckListItem() {
    val checklistViewModel = LocalCheckListViewModelProvider.current
    var isEditing by remember { mutableStateOf(false) }
    var taskName by remember { mutableStateOf("") }
    val focusRequester = remember { FocusRequester() }
    val scope = rememberCoroutineScope()

    ListItem(
        colors = ListItemDefaults.colors(
            containerColor = MaterialTheme.colorScheme.background,
        ),
        modifier = Modifier
            .fillMaxWidth()
            .clickable { isEditing = true },
        leadingContent = {
            Checkbox(
                checked = false,
                onCheckedChange = {},
                enabled = false
            )
        },
        trailingContent = {
            if (isEditing) {
                TextButton(
                    onClick = {
                        scope.launch {
                            if (taskName.isNotEmpty()) {
                                checklistViewModel.add(taskName = taskName)
                                isEditing = false
                            } else {
                                // If the user didn't enter a task name, remove the placeholder
                                checklistViewModel.decrementNewItemCount()
                                isEditing = false
                            }
                        }
                    }
                ) {
                    Text(stringResource(R.string.save))
                }
            }
        },
        headlineContent = {
            if (isEditing) {
                LaunchedEffect(Unit) {
                    focusRequester.requestFocus()
                }
                BasicTextField(
                    value = taskName,
                    onValueChange = { taskName = it },
                    singleLine = true,
                    cursorBrush = SolidColor(MaterialTheme.colorScheme.primary),
                    textStyle = typography(textVariant = TextVariant.Body).copy(color = MaterialTheme.colorScheme.onSurface),
                    modifier = Modifier
                        .focusRequester(focusRequester)
                )
            } else {
                Text(
                    text = stringResource(R.string.checklist_item_placeholder),
                    style = typography(textVariant = TextVariant.Body)
                )
            }
        }
    )
}

@Composable
private fun ActionButtons(
    item: ChecklistItem,
    selectedDate: LocalDate,
    currentDate: LocalDate,
    modifier: Modifier = Modifier
) {
    Row(modifier = modifier) {
        val buttonModifier = Modifier
            .weight(1f)
            .fillMaxHeight()
        val isRecurring = item.endDate == null && item.frequency != ItemFrequency.NONE
        val isWeekly = item.frequency == ItemFrequency.WEEKLY

        if (isRecurring) {
            RemoveRecurrenceButton(item, buttonModifier)
        }
        if (!isRecurring || !isWeekly) {
            RepeatTaskButton(item, buttonModifier, ItemFrequency.WEEKLY)
        }
        if (!isRecurring || isWeekly) {
            RepeatTaskButton(item, buttonModifier, ItemFrequency.DAILY)
        }
        if (selectedDate >= currentDate) {
            DeleteTaskButton(
                item.id,
                Modifier
                    .fillMaxHeight()
                    .weight(0.8f)
            )
        }
    }
}

@Composable
private fun RepeatTaskButton(item: ChecklistItem, modifier: Modifier, frequency: ItemFrequency) {
    val checklistViewModel = LocalCheckListViewModelProvider.current
    val repeatString =
        if (frequency == ItemFrequency.WEEKLY) stringResource(R.string.repeat_weekly) else "Repeat Daily"
    ActionButton(
        onClick = { checklistViewModel.setItemRecurrence(item.id, frequency) },
        icon = {
            Icon(
                painterResource(R.drawable.repeat),
                stringResource(id = R.string.repeat_item)
            )
        },
        text = repeatString,
        modifier = modifier.background(MaterialTheme.colorScheme.surfaceContainerLow)
    )
}

@Composable
private fun RemoveRecurrenceButton(item: ChecklistItem, modifier: Modifier) {
    val checklistViewModel = LocalCheckListViewModelProvider.current
    val removeRecurrenceString =
        if (item.frequency == ItemFrequency.WEEKLY) stringResource(R.string.remove_weekly) else stringResource(
            R.string.remove_daily
        )

    ActionButton(
        onClick = { checklistViewModel.removeItemRecurrence(item.id) },
        icon = {
            Icon(
                imageVector = Icons.Default.Close,
                stringResource(R.string.remove_recurrence),
                tint = MaterialTheme.colorScheme.onSurface
            )
        },
        text = removeRecurrenceString,
        modifier = modifier.background(MaterialTheme.colorScheme.surfaceContainerLow)
    )
}

@Composable
private fun DeleteTaskButton(itemId: String, modifier: Modifier) {
    val checklistViewModel = LocalCheckListViewModelProvider.current
    ActionButton(
        onClick = { checklistViewModel.delete(itemId) },
        icon = {
            Icon(
                Icons.Outlined.Delete,
                stringResource(id = R.string.delete),
                tint = MaterialTheme.colorScheme.onError
            )
        },
        text = stringResource(R.string.delete),
        modifier = modifier.background(MaterialTheme.colorScheme.error),
        textColor = MaterialTheme.colorScheme.background
    )
}

@Composable
private fun ActionButton(
    onClick: () -> Unit,
    icon: @Composable () -> Unit,
    text: String,
    modifier: Modifier,
    textColor: Color? = null
) {
    Box(
        modifier = modifier.clickable(onClick = onClick)
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.align(Alignment.Center)
        ) {
            IconButton(onClick = onClick) { icon() }
            Text(
                text = text,
                style = typography(textVariant = TextVariant.BodySmall),
                color = textColor ?: MaterialTheme.colorScheme.onBackground,
                modifier = Modifier.padding(bottom = 4.dp)
            )
        }
    }
}

@Composable
private fun AddChecklistItemButton() {
    val checklistViewModel = LocalCheckListViewModelProvider.current
    ListItem(
        colors = ListItemDefaults.colors(
            containerColor = MaterialTheme.colorScheme.background,
        ),
        modifier = Modifier
            .heightIn(min = 40.dp)
            .clickable {
                checklistViewModel.incrementNewItemCount()
            },
        leadingContent = {
            Icon(
                imageVector = Icons.Filled.Add,
                contentDescription = stringResource(id = R.string.add_new_checklist_item),
                tint = MaterialTheme.colorScheme.primary
            )
        },
        headlineContent = {
            Text(
                text = stringResource(R.string.add_new_checklist_item),
                style = typography(textVariant = TextVariant.BodySmall),
                color = MaterialTheme.colorScheme.primary
            )
        }
    )
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun rememberChecklistItemDraggableState(buttonsContainerWidthPx: Float): AnchoredDraggableState<DragValue> {
    val density = LocalDensity.current
    val anchors = DraggableAnchors {
        DragValue.Start at 0f
        DragValue.End at -buttonsContainerWidthPx
    }
    return remember {
        AnchoredDraggableState(
            initialValue = DragValue.Start,
            anchors = anchors,
            positionalThreshold = { distance: Float -> distance * 0.5f },
            velocityThreshold = { with(density) { 100.dp.toPx() } },
            snapAnimationSpec = tween(),
            decayAnimationSpec = exponentialDecay(),
            confirmValueChange = { true }
        )
    }
}

private enum class DragValue { Start, End }

private val LocalCheckListViewModelProvider =
    compositionLocalOf<ChecklistViewModel> { error("No CheckListViewModel provided") }
