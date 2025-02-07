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
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material.icons.outlined.MoreHoriz
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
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
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.RectangleShape
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.amplifyframework.datastore.generated.model.ChecklistItem
import com.amplifyframework.datastore.generated.model.ItemFrequency
import com.growthday.R
import com.growthday.enums.OfferPlacement
import com.growthday.extensions.isRecurring
import com.growthday.models.CalendarViewModel
import com.growthday.models.ChecklistItemType
import com.growthday.models.ChecklistViewModel
import com.growthday.models.LocalCalendarViewModelProvider
import com.growthday.models.LocalDeveloperOptionsProvider
import com.growthday.models.SnackbarManager
import com.growthday.models.state.ChecklistDataState
import com.growthday.models.state.ChecklistState
import com.growthday.models.state.CombinedChecklistItem
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.ClearFocusOnTap
import com.growthday.utils.HideMiniPlayerByKeyboard
import com.growthday.utils.getCurrentLocalDate
import com.growthday.utils.rememberKeyboardOpen
import com.growthday.views.LocalBottomSheetModelProvider
import com.growthday.views.LocalDialogModelProvider
import com.growthday.views.LocalPaywallProviderModel
import com.growthday.views.WeeklyCalendarView
import com.growthday.views.checklist.ChecklistCelebrationModal
import com.growthday.views.checklist.ChecklistDialog
import com.growthday.views.checklist.ChecklistDialogVariant
import kotlinx.coroutines.async
import kotlinx.coroutines.launch
import kotlinx.datetime.LocalDate
import kotlinx.datetime.toJavaLocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.roundToInt

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CheckListScreen(
    growthLoopStepId: String? = null,
    onBackTap: () -> Unit,
) {
    val focusManager = LocalFocusManager.current
    val checkListViewModel = LocalCheckListViewModelProvider.current
    val devOptionsModel = LocalDeveloperOptionsProvider.current
    val calendarViewModel: CalendarViewModel = viewModel()
    val futureDatesEnabled by devOptionsModel.checklistFutureDatesEnabled.collectAsState()
    val selectedDate by calendarViewModel.selectedDate.collectAsState()
    val currentChecklistDate by checkListViewModel.selectedDate.collectAsState()
    val isCelebrationModalPresented by checkListViewModel.isCelebrationModalPresented.collectAsState()
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    val selectedWeek by calendarViewModel.selectedWeek.collectAsState()
    val monthFormatter = remember { DateTimeFormatter.ofPattern("MMM, yyyy", Locale.getDefault()) }
    val isKeyboardOpen = rememberKeyboardOpen()

    HideMiniPlayerByKeyboard(isKeyboardOpen)

    LaunchedEffect(isKeyboardOpen) {
        if (!isKeyboardOpen) {
            checkListViewModel.unfocusChecklistItem()
            focusManager.clearFocus()
        }
    }

    LaunchedEffect(selectedDate) {
        if (selectedDate != currentChecklistDate) {
            checkListViewModel.setDate(selectedDate)
        }
    }

    CompositionLocalProvider(
        LocalCalendarViewModelProvider provides calendarViewModel,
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
                    onBackClick = {
                        onBackTap()
                    },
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
                    .pointerInput(Unit) {
                        detectTapGestures(
                            onTap = { focusManager.clearFocus() }
                        )
                    }
            ) {
                WeeklyCalendarView(futureDatesEnabled = futureDatesEnabled)
                CheckListContent(
                    growthLoopStepId
                )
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

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun CheckListContent(
    growthLoopStepId: String? = null
) {
    val checklistViewModel = LocalCheckListViewModelProvider.current
    val state by checklistViewModel.state.collectAsState()
    val calendarViewModel = LocalCalendarViewModelProvider.current
    val listState = rememberLazyListState()
    val selectedDate by calendarViewModel.selectedDate.collectAsState()

    Column(
        modifier = Modifier
            .fillMaxSize()
    ) {
        when (state) {
            is ChecklistState.Loading -> {
                CircularProgressIndicator(
                    modifier = Modifier
                        .weight(1f)
                        .align(Alignment.CenterHorizontally)
                        .padding(horizontal = 12.dp, vertical = 12.dp)
                )
            }

            is ChecklistState.Error -> {

            }

            is ChecklistState.Data -> {
                val dataState = (state as ChecklistState.Data).dataState
                val uiState = (state as ChecklistState.Data).uiState
                when (dataState) {
                    is ChecklistDataState.Loading -> {
                        CircularProgressIndicator(
                            modifier = Modifier
                                .weight(1f)
                                .align(Alignment.CenterHorizontally)
                                .padding(horizontal = 12.dp, vertical = 12.dp)
                        )

                    }

                    is ChecklistDataState.Error -> {

                    }

                    is ChecklistDataState.Data -> {
                        val scope = rememberCoroutineScope()
                        val filteredItems = dataState.items.filter {
                            it.itemCompletion.deleted == false
                        }
                        LazyColumn(
                            state = listState,
                            modifier = Modifier
                                .weight(1f)
                                .fillMaxWidth()
                        ) {
                            items(
                                items = filteredItems,
                                key = { it.item.id }
                            ) { item ->
                                when (item.itemType) {
                                    ChecklistItemType.PLACEHOLDER -> PlaceholderCheckListItem(
                                        growthLoopStepId = growthLoopStepId,
                                        shouldRequestFocus = (uiState.focusedItemId == item.id),
                                        item = item
                                    )

                                    ChecklistItemType.REAL -> {
                                        val isTodayOrFuture =
                                            LocalDate.parse(item.item.date) <= selectedDate
                                        if (isTodayOrFuture || item.item.frequency == ItemFrequency.NONE) {
                                            CheckListItem(
                                                checklistItem = item,
                                                growthLoopStepId = growthLoopStepId
                                            )
                                        }
                                    }
                                }
                            }

                            item {
                                AddChecklistItemButton(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(start = 12.dp, bottom = 60.dp),
                                    onAddClicked = {
                                        scope.launch {
                                            async {
                                                checklistViewModel.addPlaceholderItem()
                                            }.await()
                                            listState.animateScrollToItem(filteredItems.size)
                                        }
                                    }
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun CheckListItem(
    checklistItem: CombinedChecklistItem,
    styles: ChecklistItemStyles = ChecklistItemStyles(),
    growthLoopStepId: String? = null,
    swipeActionsEnabled: Boolean = true
) {
    val calendarViewModel = LocalCalendarViewModelProvider.current
    val checklistViewModel = LocalCheckListViewModelProvider.current
    val dialogViewModel = LocalDialogModelProvider.current
    val bottomSheet = LocalBottomSheetModelProvider.current
    val focusManager = LocalFocusManager.current
    val density = LocalDensity.current
    val context = LocalContext.current
    var isEditing by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    val currentDate = getCurrentLocalDate()
    val selectedDate by calendarViewModel.selectedDate.collectAsState()
    val focusRequester = remember { FocusRequester() }
    var taskName by remember { mutableStateOf(checklistItem.item.title) }
    var editedTaskName by remember { mutableStateOf(TextFieldValue(text = checklistItem.item.title)) }
    var completed by remember { mutableStateOf(checklistItem.itemCompletion.completed) }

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
            .clip(RectangleShape)
    ) {
        if (swipeActionsEnabled) {
            SwipeActionButtons(
                item = checklistItem.item,
                selectedDate = selectedDate,
                currentDate = currentDate,
                modifier = Modifier
                    .align(Alignment.CenterEnd)
                    .width(swipeActionContainerWidth)
                    .offset {
                        IntOffset(
                            x = (swipeActionContainerWidthPx + draggableState.offset).roundToInt(),
                            y = 0
                        )
                    }
            )
        }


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
                            checklistItem.item.id,
                            newValue
                        )
                        growthLoopStepId?.let {
                            scope.launch {
                                checklistViewModel.upsertGrowthLoopProgress(it)
                            }
                        }
                        if (completed) {
                            SnackbarManager.show(context.getString(R.string.awesome_effort_task_completed))
                        }
                    }
                )
            },
            trailingContent = {
                Row(
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    if (
                        checklistItem.item.frequency != ItemFrequency.NONE &&
                        checklistItem.item.endDate == null &&
                        selectedDate == currentDate
                    ) {
                        Icon(
                            painterResource(R.drawable.repeat),
                            stringResource(R.string.repeat_item)
                        )
                    }
                    Spacer(modifier = Modifier.padding(2.dp))
                    if (isEditing) {
                        SaveTaskButton(enabled = editedTaskName.text.trim().isNotEmpty()) {
                            if (checklistItem.item.frequency == ItemFrequency.NONE || selectedDate < currentDate) {
                                scope.launch {
                                    checklistViewModel.changeTaskTitle(
                                        editedTaskName.text,
                                        checklistItem.item.id
                                    )
                                    taskName = editedTaskName.text
                                    focusManager.clearFocus()
                                    SnackbarManager.show(context.getString(R.string.task_saved))
                                }
                            } else {
                                dialogViewModel.show {
                                    ChecklistDialog(
                                        variant = ChecklistDialogVariant.EditTaskConfirmation(
                                            handleSingleInstanceSave = {
                                                checklistViewModel.changeTaskTitle(
                                                    editedTaskName.text,
                                                    checklistItem.item.id
                                                )
                                                focusManager.clearFocus()
                                                SnackbarManager.show(context.getString(R.string.task_saved))
                                            },
                                            handleAllInstancesSave = {
                                                checklistViewModel.changeTaskTitle(
                                                    editedTaskName.text,
                                                    checklistItem.item.id,
                                                    includeAllFutureInstances = true
                                                )
                                                focusManager.clearFocus()
                                                SnackbarManager.show(context.getString(R.string.recurring_task_saved))
                                            }
                                        )
                                    )
                                }
                            }
                        }
                    } else {
                        TaskActionButton(
                            item = checklistItem.item,
                            selectedDate = selectedDate,
                            currentDate = currentDate,
                            showActionSheet = { content ->
                                bottomSheet.show { content() }
                            },
                            hideActionSheet = {
                                bottomSheet.hide()
                            },
                            showDialog = { content ->
                                dialogViewModel.show(content)
                            },
                            checklistViewModel = checklistViewModel
                        )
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
                            editedTaskName = TextFieldValue(text = taskName)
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

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun PlaceholderCheckListItem(
    item: CombinedChecklistItem,
    growthLoopStepId: String? = null,
    styles: ChecklistItemStyles = ChecklistItemStyles(),
    shouldRequestFocus: Boolean,
) {
    val checklistViewModel = LocalCheckListViewModelProvider.current
    var taskName by remember { mutableStateOf(TextFieldValue(text = item.item.title)) }
    var isEditing by remember { mutableStateOf(false) }
    var isEntitled by remember { mutableStateOf(false) }
    val focusRequester = remember { FocusRequester() }
    val focusManager = LocalFocusManager.current
    val paywallProviderViewModel = LocalPaywallProviderModel.current

    LaunchedEffect(shouldRequestFocus) {
        if (shouldRequestFocus) {
            focusRequester.requestFocus() // Request focus on this item
        }
    }

    ListItem(
        colors = ListItemDefaults.colors(
            containerColor = styles.containerColor ?: MaterialTheme.colorScheme.background,
        ),
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(min = 20.dp),
        leadingContent = {
            Checkbox(
                checked = false,
                onCheckedChange = {},
                enabled = false,
            )
        },
        headlineContent = {
            EditableTaskTitle(
                value = taskName,
                onValueChange = {
                    taskName = it
                },
                onFocusChanged = { isFocused ->
                    if (!isEntitled && isFocused) {
                        paywallProviderViewModel.showPaywallForLockedContent(
                            placement = OfferPlacement.CHECKLIST,
                            validEntitlementsClickHandler = {},
                            onComplete = { hasPurchased ->
                                if (hasPurchased) {
                                    isEntitled = true
                                    isEditing = isFocused
                                } else {
                                    focusManager.clearFocus()
                                    taskName = TextFieldValue(text = "")
                                }
                            }
                        )
                    } else {
                        isEditing = isFocused
                        if (!isFocused) {
                            if (taskName.text.trim().isNotEmpty()) {
                                checklistViewModel.add(
                                    itemId = item.item.id,
                                    taskName = taskName.text,
                                    growthLoopStepId = growthLoopStepId
                                )
                                taskName = TextFieldValue("")
                            } else {
                                taskName = TextFieldValue("")
                            }
                        }
                    }
                },
                focusRequester = focusRequester,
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

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun EditableTaskTitle(
    value: TextFieldValue,
    onValueChange: (TextFieldValue) -> Unit,
    onFocusChanged: (Boolean) -> Unit,
    focusRequester: FocusRequester,
) {
    val scope = rememberCoroutineScope()
    val maxChars = 300
    val bringIntoViewRequester = remember { BringIntoViewRequester() }
    var isFocused by remember { mutableStateOf(false) }

    Box(
        modifier = Modifier
            .fillMaxWidth(),
        contentAlignment = Alignment.CenterStart
    ) {
        BasicTextField(
            value = value,
            onValueChange = { newVal ->
                if (newVal.text.length <= maxChars) {
                    onValueChange(newVal)
                }
            },
            decorationBox = { innerTextField ->
                Box {
                    innerTextField()
                    if (value.text.isEmpty()) {
                        Text(
                            text = stringResource(R.string.add_a_task),
                            color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.5f)
                        )
                    }
                }
            },
            singleLine = false,
            onTextLayout = { res ->
                if (isFocused) {
                    val cursorRect =
                        res.getCursorRect(value.selection.start) // Get Text Field cursor position
                    scope.launch {
                        bringIntoViewRequester.bringIntoView(cursorRect) // Scroll to Text Field cursor position by typing
                    }
                }
            },
            cursorBrush = SolidColor(MaterialTheme.colorScheme.primary),
            textStyle = typography(textVariant = TextVariant.Body).copy(
                color = MaterialTheme.colorScheme.onSurface,
            ),
            modifier = Modifier
                .bringIntoViewRequester(bringIntoViewRequester)
                .focusRequester(focusRequester)
                .fillMaxWidth()
                .align(Alignment.CenterStart)
                .onFocusChanged {
                    isFocused = it.isFocused
                    onFocusChanged(isFocused)
                }
        )

        if (isFocused) {
            ClearFocusOnTap()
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
    val canEditRecurrence = selectedDate == currentDate
    Row(modifier = modifier) {
        val buttonModifier = Modifier
            .fillMaxHeight()
            .width(75.dp)
        val isRecurring = item.endDate == null && item.frequency != ItemFrequency.NONE

        if (canEditRecurrence) {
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
    val context = LocalContext.current
    ActionButton(
        onClick = {
            checklistViewModel.setItemRecurrence(item.id, frequency)
            SnackbarManager.show(context.getString(R.string.task_set_to_recur_daily))
        },
        icon = {
            Icon(
                painterResource(R.drawable.repeat),
                stringResource(id = R.string.repeat_item)
            )
        },
        text = stringResource(R.string.repeat),
        modifier = modifier.background(MaterialTheme.colorScheme.surfaceContainerLow)
    )
}

@Composable
private fun RemoveRecurrenceButton(item: ChecklistItem, modifier: Modifier) {
    val checklistViewModel = LocalCheckListViewModelProvider.current
    val context = LocalContext.current
    ActionButton(
        onClick = {
            checklistViewModel.removeItemRecurrence(item.id)
            SnackbarManager.show(context.getString(R.string.cancelled_daily_recurrence))
        },
        icon = {
            Icon(
                imageVector = Icons.Default.Close,
                stringResource(R.string.remove_recurrence),
                tint = MaterialTheme.colorScheme.onSurface
            )
        },
        text = stringResource(R.string.stop),
        modifier = modifier.background(MaterialTheme.colorScheme.surfaceContainerLow)
    )
}

@Composable
private fun DeleteTaskButton(item: ChecklistItem, modifier: Modifier) {
    val dialogProvider = LocalDialogModelProvider.current
    val checklistViewModel = LocalCheckListViewModelProvider.current
    val calendarViewModel = LocalCalendarViewModelProvider.current
    val selectedDate by calendarViewModel.selectedDate.collectAsState()
    val focusManager = LocalFocusManager.current
    ActionButton(
        onClick = {
            if (item.frequency == ItemFrequency.NONE || selectedDate < getCurrentLocalDate()) {
                checklistViewModel.delete(item.id)
            } else {
                dialogProvider.show {
                    ChecklistDialog(
                        variant = ChecklistDialogVariant.DeleteTaskConfirmation(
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
                    )
                }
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
    val paywallProvider = LocalPaywallProviderModel.current

    ListItem(
        colors = ListItemDefaults.colors(
            containerColor = backgroundColor,
        ),
        modifier = modifier
            .clickable {
                paywallProvider.showPaywallForLockedContent(
                    placement = OfferPlacement.CHECKLIST,
                    validEntitlementsClickHandler = onAddClicked,
                    onComplete = { hasPurchased ->
                        if (hasPurchased) onAddClicked()
                    }
                )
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

@Composable
private fun TaskActionButton(
    item: ChecklistItem,
    selectedDate: LocalDate,
    currentDate: LocalDate,
    showActionSheet: (@Composable () -> Unit) -> Unit,
    hideActionSheet: () -> Unit,
    showDialog: (@Composable () -> Unit) -> Unit,
    checklistViewModel: ChecklistViewModel,
) {
    val context = LocalContext.current
    val focusManager = LocalFocusManager.current
    IconButton(onClick = {
        showActionSheet {
            TaskActionSheetContent(
                isTaskRecurring = item.isRecurring(),
                canEditRecurrence = selectedDate == currentDate,
                deleteTask = {
                    hideActionSheet()
                    item.apply {
                        if (isRecurring()) {
                            showDialog {
                                ChecklistDialog(
                                    variant = ChecklistDialogVariant.DeleteTaskConfirmation(
                                        handleSingleInstanceSave = {
                                            checklistViewModel.delete(this.id)
                                            focusManager.clearFocus()
                                        },
                                        handleAllInstancesSave = {
                                            checklistViewModel.delete(
                                                this.id,
                                                includeAllFutureInstances = true
                                            )
                                            focusManager.clearFocus()
                                        }
                                    )
                                )
                            }
                        } else {
                            checklistViewModel.delete(this.id)
                        }
                    }
                },
                repeatTask = {
                    hideActionSheet()
                    checklistViewModel.setItemRecurrence(
                        item.id,
                        ItemFrequency.DAILY
                    )
                    SnackbarManager.show(context.getString(R.string.task_set_to_recur_daily))
                },
                stopRecurrence = {
                    hideActionSheet()
                    checklistViewModel.removeItemRecurrence(item.id)
                    SnackbarManager.show(context.getString(R.string.cancelled_daily_recurrence))
                },
                dismiss = {
                    hideActionSheet()
                },
            )
        }
    }) {
        Icon(
            Icons.Outlined.MoreHoriz,
            stringResource(R.string.delete_item)
        )
    }
}

@Composable
private fun TaskActionSheetContent(
    canEditRecurrence: Boolean,
    isTaskRecurring: Boolean,
    deleteTask: () -> Unit,
    repeatTask: () -> Unit,
    stopRecurrence: () -> Unit,
    dismiss: () -> Unit,
) {

    @Composable
    fun RecurrenceButton() {
        var label = stringResource(R.string.repeat_daily)
        var onClick = repeatTask

        if (isTaskRecurring) {
            label = stringResource(R.string.stop_repeating)
            onClick = stopRecurrence
        }

        Box(
            modifier = Modifier.clip(
                RoundedCornerShape(
                    topStart = 8.dp,
                    topEnd = 8.dp,
                )
            )
        ) {
            ListItem(
                modifier = Modifier.clickable {
                    onClick.invoke()
                },
                leadingContent = {
                    Icon(
                        painter = painterResource(id = R.drawable.repeat),
                        contentDescription = stringResource(R.string.repeat_daily)
                    )
                },
                headlineContent = {
                    Text(
                        text = label,
                        style = typography(textVariant = TextVariant.Button)
                    )
                }
            )
        }
    }

    @Composable
    fun DeleteButton() {
        Box(
            modifier = Modifier.clip(
                RoundedCornerShape(
                    bottomStart = 8.dp,
                    bottomEnd = 8.dp,
                )
            )
        ) {
            ListItem(
                modifier = Modifier.clickable {
                    deleteTask()
                },
                leadingContent = {
                    Icon(
                        imageVector = Icons.Outlined.Delete,
                        contentDescription = stringResource(R.string.repeat_daily),
                        tint = MaterialTheme.colorScheme.error
                    )
                },
                headlineContent = {
                    Text(
                        text = stringResource(R.string.delete),
                        style = typography(textVariant = TextVariant.Button)
                            .copy(color = MaterialTheme.colorScheme.error)
                    )
                }
            )
        }
    }

    @Composable
    fun DismissButton() {
        Box(
            modifier = Modifier.clip(
                RoundedCornerShape(8.dp)
            )
        ) {
            ListItem(
                modifier = Modifier.clickable {
                    dismiss()
                },
                headlineContent = {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.Center,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = stringResource(R.string.dismiss),
                            style = typography(textVariant = TextVariant.Button)
                        )
                    }
                }
            )
        }
    }


    Column(
        modifier = Modifier
            .padding(horizontal = 20.dp)
            .padding(bottom = 20.dp)
            .background(shape = RoundedCornerShape(20.dp), color = Color.Unspecified)
    ) {
        if (canEditRecurrence) {
            RecurrenceButton()
            HorizontalDivider()
        }
        DeleteButton()
        Spacer(Modifier.padding(vertical = 12.dp))
        DismissButton()
        Spacer(Modifier.padding(bottom = 12.dp))
    }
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
