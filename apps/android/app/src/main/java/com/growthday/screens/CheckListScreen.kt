package com.growthday.screens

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
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ListItem
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.RectangleShape
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.amplifyframework.datastore.generated.model.ChecklistItem
import com.amplifyframework.datastore.generated.model.ItemFrequency
import com.growthday.R
import com.growthday.models.CalendarViewModel
import com.growthday.models.ChecklistViewModel
import com.growthday.models.CompletableChecklistItem
import com.growthday.models.LocalCalendarViewModelProvider
import com.growthday.models.LocalDeveloperOptionsProvider
import com.growthday.models.SnackbarManager
import com.growthday.navigation.LocalAuthNavController
import com.growthday.services.Entitlement
import com.growthday.services.OfferPlacement
import com.growthday.services.RevenueCatService
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.getCurrentLocalDate
import com.growthday.views.WeeklyCalendarView
import com.growthday.views.checklist.ChecklistCelebrationModal
import com.growthday.views.checklist.ChecklistDialog
import com.growthday.views.checklist.ChecklistDialogVariant
import com.growthday.views.player.HideMiniPlayer
import com.revenuecat.purchases.Offering
import com.revenuecat.purchases.ui.revenuecatui.PaywallDialog
import com.revenuecat.purchases.ui.revenuecatui.PaywallDialogOptions
import kotlinx.coroutines.launch
import kotlinx.datetime.LocalDate
import kotlinx.datetime.toJavaLocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.roundToInt

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CheckListScreen(
    growthLoopStepId: String? = null
) {
    val navController = LocalAuthNavController.current
    val focusManager = LocalFocusManager.current
    val checkListViewModel = LocalCheckListViewModelProvider.current
    val devOptionsModel = LocalDeveloperOptionsProvider.current
    val calendarViewModel: CalendarViewModel = viewModel()
    val futureDatesEnabled by devOptionsModel.checklistFutureDatesEnabled.collectAsState()
    val selectedDate by calendarViewModel.selectedDate.collectAsState()
    val checklistItems by checkListViewModel.completableChecklistItems.collectAsState()
    val isCelebrationModalPresented by checkListViewModel.isCelebrationModalPresented.collectAsState()
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    val confirmationDialog = remember { mutableStateOf<ChecklistDialogVariant?>(null) }
    val selectedWeek by calendarViewModel.selectedWeek.collectAsState()
    val monthFormatter = remember { DateTimeFormatter.ofPattern("MMM, yyyy", Locale.getDefault()) }

    LaunchedEffect(selectedDate) {
        checkListViewModel.setDate(selectedDate)
    }

    HideMiniPlayer()

    CompositionLocalProvider(
        LocalCalendarViewModelProvider provides calendarViewModel,
        LocalDialogVariantProvider provides confirmationDialog
    ) {
        Scaffold(
            modifier = Modifier
                .fillMaxSize()
                .consumeWindowInsets(PaddingValues(bottom = (120).dp))
                .imePadding(),
            topBar = {
                ToolBar(
                    title = stringResource(R.string.checklists),
                    isVisible = true,
                    onBackClick = { navController.popBackStack() },
                    actions = {
                        Text(
                            text = monthFormatter.format(selectedWeek.sundayStart.toJavaLocalDate()),
                            style = typography(textVariant = TextVariant.Body).copy(color = MaterialTheme.colorScheme.onSurface)
                        )
                    }
                )
            }
        ) { innerPadding ->
            Column(
                modifier = Modifier
                    .padding(top = innerPadding.calculateTopPadding())
                    .fillMaxSize()
                    .clickable(
                        interactionSource = remember { MutableInteractionSource() },
                        indication = null
                    ) { focusManager.clearFocus() }
            ) {
                WeeklyCalendarView(futureDatesEnabled = futureDatesEnabled)
                CheckListContent(
                    checklistItems.values.toList(),
                    growthLoopStepId
                )
                confirmationDialog.value?.let {
                    ChecklistDialog(
                        handleDismiss = { confirmationDialog.value = null },
                        variant = it
                    )
                }
            }
            if (isCelebrationModalPresented) {
                ChecklistCelebrationModal(
                    handleDismiss = {
                        checkListViewModel.isCelebrationModalPresented.value = false
                    },
                    sheetState = sheetState
                )
            }
        }
    }
}

@Composable
private fun CheckListContent(
    checklistItems: List<CompletableChecklistItem>,
    growthLoopStepId: String? = null
) {
    val checklistViewModel = LocalCheckListViewModelProvider.current
    val calendarViewModel = LocalCalendarViewModelProvider.current
    val placeholderItemCount by checklistViewModel.placeholderItemCount.collectAsState()
    val isLoading by checklistViewModel.isLoading.collectAsState()
    var shouldRequestFocus by remember { mutableStateOf(false) }
    val listState = rememberLazyListState()
    val selectedDate by calendarViewModel.selectedDate.collectAsState()

    Column(
        modifier = Modifier
            .fillMaxSize()
    ) {
        if (isLoading) {
            CircularProgressIndicator(
                modifier = Modifier
                    .weight(1f)
                    .align(Alignment.CenterHorizontally)
                    .padding(horizontal = 12.dp, vertical = 12.dp)
            )
        } else {
            LazyColumn(
                state = listState,
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
            ) {
                items(checklistItems, key = { it.checklistItem.id }) { item ->
                    val isTodayOrFuture = LocalDate.parse(item.checklistItem.date) <= selectedDate
                    if (isTodayOrFuture || item.checklistItem.frequency == ItemFrequency.NONE) {
                        CheckListItem(
                            item = item,
                            growthLoopStepId = growthLoopStepId
                        )
                    }
                }
                items(placeholderItemCount) { index ->
                    PlaceholderCheckListItem(
                        shouldRequestFocus = index == placeholderItemCount - 1 && shouldRequestFocus,
                        onFocusHandled = { shouldRequestFocus = false }
                    )
                }
            }
            AddChecklistItemButton(
                modifier = Modifier.heightIn(45.dp),
                onAddClicked = {
                    checklistViewModel.incrementNewItemCount()
                    shouldRequestFocus = true

                }
            )
        }
    }

    LaunchedEffect(placeholderItemCount) {
        if (shouldRequestFocus) {
            listState.animateScrollToItem(checklistItems.size + placeholderItemCount - 1)
        }
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun CheckListItem(
    item: CompletableChecklistItem,
    styles: ChecklistItemStyles = ChecklistItemStyles(),
    growthLoopStepId: String? = null,
    swipeActionsEnabled: Boolean = true
) {
    if (item.itemCompletion.deleted) return
    var isEditing by remember { mutableStateOf(false) }
    val focusManager = LocalFocusManager.current
    val scope = rememberCoroutineScope()
    val density = LocalDensity.current
    val calendarViewModel = LocalCalendarViewModelProvider.current
    val checklistViewModel = LocalCheckListViewModelProvider.current
    val confirmationDialog = LocalDialogVariantProvider.current
    val currentDate = getCurrentLocalDate()
    val selectedDate by calendarViewModel.selectedDate.collectAsState()
    val focusRequester = remember { FocusRequester() }
    var taskName by remember { mutableStateOf(item.checklistItem.title) }
    var editedTaskName by remember { mutableStateOf(item.checklistItem.title) }
    var completed by remember { mutableStateOf(item.itemCompletion.completed) }

    // Calculate the number of visible swipe action buttons
    val swipeActionCount = when {
        selectedDate < currentDate -> 1 // Only delete button
        selectedDate == currentDate -> 2 // Delete and recurrence buttons
        else -> 0 // Can't access future dates
    }

    // Calculate the width based on the number of visible swipe action buttons
    val swipeActionContainerWidth = 75.dp * swipeActionCount
    val swipeActionContainerWidthPx = with(density) { swipeActionContainerWidth.toPx() }
    val draggableState = rememberChecklistItemDraggableState(swipeActionContainerWidthPx)

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(styles.containerHeight)
            .clip(RectangleShape)
    ) {
        SwipeActionButtons(
            item = item.checklistItem,
            selectedDate = selectedDate,
            currentDate = currentDate,
            modifier = Modifier
                .align(Alignment.CenterEnd)
                .width(swipeActionContainerWidth)
                .fillMaxHeight()
                .offset {
                    IntOffset(
                        x = (swipeActionContainerWidthPx + draggableState.offset).roundToInt(),
                        y = 0
                    )
                }
        )

        ListItem(
            colors = ListItemDefaults.colors(
                containerColor = styles.containerColor ?: MaterialTheme.colorScheme.background,
            ),
            leadingContent = {
                Checkbox(
                    checked = completed,
                    onCheckedChange = { newValue ->
                        completed = newValue
                        checklistViewModel.setItemCompleted(
                            item.checklistItem.id,
                            newValue
                        )
                        growthLoopStepId?.let {
                            scope.launch {
                                checklistViewModel.upsertGrowthLoopProgress(it)
                            }
                        }
                        if (completed) {
                            SnackbarManager.show("Awesome effort! Task completed!")
                        }
                    }
                )
            },
            trailingContent = {
                Row(
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    if (
                        item.checklistItem.frequency != ItemFrequency.NONE &&
                        item.checklistItem.endDate == null &&
                        selectedDate == currentDate
                    ) {
                        Icon(
                            painterResource(R.drawable.repeat),
                            stringResource(R.string.repeat_item)
                        )
                    }
                    Spacer(modifier = Modifier.padding(2.dp))
                    if (isEditing) {
                        SaveTaskButton(enabled = editedTaskName.isNotEmpty()) {
                            if (item.checklistItem.frequency == ItemFrequency.NONE || selectedDate < currentDate) {
                                scope.launch {
                                    checklistViewModel.changeTaskTitle(
                                        editedTaskName,
                                        item.checklistItem.id
                                    )
                                    taskName = editedTaskName
                                    focusManager.clearFocus()
                                    SnackbarManager.show("Task saved")
                                }
                            } else {
                                confirmationDialog.value =
                                    ChecklistDialogVariant.EditTaskConfirmation(
                                        handleSingleInstanceSave = {
                                            checklistViewModel.changeTaskTitle(
                                                editedTaskName,
                                                item.checklistItem.id
                                            )
                                            focusManager.clearFocus()
                                            SnackbarManager.show("Task saved")
                                        },
                                        handleAllInstancesSave = {
                                            checklistViewModel.changeTaskTitle(
                                                editedTaskName,
                                                item.checklistItem.id,
                                                includeAllFutureInstances = true
                                            )
                                            focusManager.clearFocus()
                                            SnackbarManager.show("Recurring task saved")
                                        }
                                    )
                            }
                        }
                    }
                }
            },
            headlineContent = {
                EditableTaskTitle(
                    value = editedTaskName,
                    onValueChange = { editedTaskName = it },
                    onFocusChanged = { isFocused ->
                        isEditing = isFocused
                        if (!isFocused) {
                            editedTaskName = taskName
                        }
                    },
                    focusRequester = focusRequester
                )
            },
            modifier = Modifier
                .then(
                    if (swipeActionsEnabled) {
                        Modifier
                            .offset { IntOffset(draggableState.offset.roundToInt(), 0) }
                            .anchoredDraggable(draggableState, Orientation.Horizontal)
                    } else {
                        Modifier
                    }
                )
                .fillMaxWidth()
        )
    }
}

@Composable
fun PlaceholderCheckListItem(
    styles: ChecklistItemStyles = ChecklistItemStyles(),
    shouldRequestFocus: Boolean,
    onFocusHandled: () -> Unit
) {
    val checklistViewModel = LocalCheckListViewModelProvider.current
    val placeholderString = stringResource(R.string.checklist_item_placeholder)
    var taskName by remember { mutableStateOf("") }
    var isEditing by remember { mutableStateOf(false) }
    val focusRequester = remember { FocusRequester() }

    LaunchedEffect(shouldRequestFocus) {
        if (shouldRequestFocus) {
            focusRequester.requestFocus() // Request focus on this item
            onFocusHandled()
        }
    }
    ListItem(
        colors = ListItemDefaults.colors(
            containerColor = styles.containerColor ?: MaterialTheme.colorScheme.background,
        ),
        modifier = Modifier
            .fillMaxWidth()
            .height(styles.containerHeight),
        leadingContent = {
            Checkbox(
                checked = false,
                onCheckedChange = {},
                enabled = false
            )
        },
        headlineContent = {
            EditableTaskTitle(
                value = taskName,
                onValueChange = { taskName = it },
                onFocusChanged = { isFocused ->
                    isEditing = isFocused
                    if (!isFocused) {
                        if (taskName.isNotEmpty()) {
                            checklistViewModel.add(taskName = taskName)
                        }
                    }
                },
                focusRequester = focusRequester,
                placeholder = placeholderString
            )
        }
    )
}

@Composable
private fun SaveTaskButton(
    enabled: Boolean,
    handleSave: () -> Unit
) {
    TextButton(
        enabled = enabled,
        onClick = { handleSave() }
    ) {
        Text(stringResource(R.string.save))
    }
}

@Composable
private fun EditableTaskTitle(
    value: String,
    onValueChange: (String) -> Unit,
    onFocusChanged: (Boolean) -> Unit,
    focusRequester: FocusRequester,
    placeholder: String? = null
) {
    val maxChars = 300
    var shouldShowPlaceholder by remember { mutableStateOf(true) }

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .wrapContentHeight()
    ) {
        BasicTextField(
            value = value,
            onValueChange = { newVal ->
                if (newVal.length <= maxChars) {
                    onValueChange(newVal)
                }
            },
            singleLine = false,
            cursorBrush = SolidColor(MaterialTheme.colorScheme.primary),
            textStyle = typography(textVariant = TextVariant.Body).copy(color = MaterialTheme.colorScheme.onSurface),
            modifier = Modifier
                .focusRequester(focusRequester)
                .onFocusChanged {
                    shouldShowPlaceholder = !it.isFocused && value.isEmpty()
                    onFocusChanged(it.isFocused)
                }
                .fillMaxWidth()
                .wrapContentHeight()
        )

        if (placeholder != null && shouldShowPlaceholder) {
            Text(
                text = placeholder,
                color = MaterialTheme.colorScheme.onSurface,
                modifier = Modifier.alpha(0.5f)
            )
        }
    }
}

@Composable
private fun SwipeActionButtons(
    item: ChecklistItem,
    selectedDate: LocalDate,
    currentDate: LocalDate,
    modifier: Modifier = Modifier
) {
    Row(modifier = modifier) {
        val buttonModifier = Modifier
            .fillMaxHeight()
            .width(75.dp)
        val isRecurring = item.endDate == null && item.frequency != ItemFrequency.NONE

        if (selectedDate == currentDate) {
            if (!isRecurring) {
                RepeatTaskButton(item, buttonModifier, ItemFrequency.DAILY)
            } else {
                RemoveRecurrenceButton(item, buttonModifier)
            }
        }
        DeleteTaskButton(item, buttonModifier)
    }
}

@Composable
private fun RepeatTaskButton(item: ChecklistItem, modifier: Modifier, frequency: ItemFrequency) {
    val checklistViewModel = LocalCheckListViewModelProvider.current
    ActionButton(
        onClick = {
            checklistViewModel.setItemRecurrence(item.id, frequency)
            SnackbarManager.show("Task set to recur daily")
        },
        icon = {
            Icon(
                painterResource(R.drawable.repeat),
                stringResource(id = R.string.repeat_item)
            )
        },
        text = "Repeat",
        modifier = modifier.background(MaterialTheme.colorScheme.surfaceContainerLow)
    )
}

@Composable
private fun RemoveRecurrenceButton(item: ChecklistItem, modifier: Modifier) {
    val checklistViewModel = LocalCheckListViewModelProvider.current

    ActionButton(
        onClick = {
            checklistViewModel.removeItemRecurrence(item.id)
            SnackbarManager.show("Cancelled daily recurrence")
        },
        icon = {
            Icon(
                imageVector = Icons.Default.Close,
                stringResource(R.string.remove_recurrence),
                tint = MaterialTheme.colorScheme.onSurface
            )
        },
        text = "Stop",
        modifier = modifier.background(MaterialTheme.colorScheme.surfaceContainerLow)
    )
}

@Composable
private fun DeleteTaskButton(item: ChecklistItem, modifier: Modifier) {
    val checklistDialog = LocalDialogVariantProvider.current
    val checklistViewModel = LocalCheckListViewModelProvider.current
    val calendarViewModel = LocalCalendarViewModelProvider.current
    val selectedDate by calendarViewModel.selectedDate.collectAsState()
    val focusManager = LocalFocusManager.current
    ActionButton(
        onClick = {
            if (item.frequency == ItemFrequency.NONE || selectedDate < getCurrentLocalDate()) {
                checklistViewModel.delete(item.id)
            } else {
                checklistDialog.value = ChecklistDialogVariant.DeleteTaskConfirmation(
                    handleSingleInstanceSave = {
                        checklistViewModel.delete(item.id)
                        focusManager.clearFocus()
                    },
                    handleAllInstancesSave = {
                        checklistViewModel.delete(
                            item.id,
                            includeAllFutureInstances = true
                        )
                        focusManager.clearFocus()
                    }
                )
            }
        },
        icon = {
            Icon(
                Icons.Outlined.Delete,
                stringResource(id = R.string.delete),
                tint = MaterialTheme.colorScheme.onError
            )
        },
        text = stringResource(R.string.delete),
        modifier = modifier.background(MaterialTheme.colorScheme.error),
        textColor = Color.White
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
        modifier = modifier
            .clickable(onClick = onClick)
            .heightIn(max = 75.dp)
            .width(75.dp)
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier
                .align(Alignment.Center)
                .padding(horizontal = 4.dp)
        ) {
            IconButton(onClick = onClick) { icon() }
            Text(
                text = text,
                style = typography(textVariant = TextVariant.BodySmall),
                color = textColor ?: MaterialTheme.colorScheme.onBackground,
                textAlign = TextAlign.Center,
                modifier = Modifier
                    .padding(bottom = 4.dp)
                    .fillMaxWidth()
            )
        }
    }
}

@Composable
fun AddChecklistItemButton(
    modifier: Modifier = Modifier,
    backgroundColor: Color = MaterialTheme.colorScheme.background,
    onAddClicked: () -> Unit
) {
    var clickHandler by remember { mutableStateOf(onAddClicked) }
    var isShowingPaywall by remember { mutableStateOf(false) }
    var offering by remember { mutableStateOf<Offering?>(null) }

    LaunchedEffect(Unit) {
        val hasEntitlement = RevenueCatService.hasValidEntitlement(Entitlement.baseSubscription)
        offering = RevenueCatService.currentOffering(OfferPlacement.CHECKLIST)
        clickHandler = if (hasEntitlement) onAddClicked else {
            { isShowingPaywall = true }
        }
    }

    if (isShowingPaywall) {
        PaywallDialog(
            PaywallDialogOptions.Builder()
                .setShouldDisplayBlock {
                    isShowingPaywall
                }
                .setOffering(offering)
                .setDismissRequest { isShowingPaywall = false }
                .build()
        )
    }

    ListItem(
        colors = ListItemDefaults.colors(
            containerColor = backgroundColor,
        ),
        modifier = modifier
            .clickable {
                clickHandler()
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

data class ChecklistItemStyles(
    val containerColor: Color? = null,
    val containerHeight: Dp = Dp.Unspecified,
)

enum class DragValue { Start, End }

val LocalCheckListViewModelProvider =
    compositionLocalOf<ChecklistViewModel> { error("No CheckListViewModel provided") }
val LocalDialogVariantProvider =
    compositionLocalOf<MutableState<ChecklistDialogVariant?>> { error("No ChecklistDialogVariant provided") }
