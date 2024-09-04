package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.Checklist
import com.amplifyframework.datastore.generated.model.ChecklistItem
import com.amplifyframework.datastore.generated.model.DayOfWeek
import com.amplifyframework.datastore.generated.model.ItemCompletion
import com.amplifyframework.datastore.generated.model.ItemFrequency
import com.growthday.services.api.requests.CheckListRequests
import kotlinx.coroutines.Deferred
import kotlinx.coroutines.async
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.datetime.LocalDate
import kotlinx.datetime.format

class ChecklistViewModel : ViewModel() {
    private val _selectedDate = MutableStateFlow(CalendarViewModel.currentDate)
    private val _checklistItems = MutableStateFlow<Map<String, ChecklistItem>>(emptyMap())
    private val _dailyChecklistItems = MutableStateFlow<Map<String, ChecklistItem>>(emptyMap())
    private val _weeklyChecklistItems = MutableStateFlow<Map<String, ChecklistItem>>(emptyMap())
    private val _checklist = MutableStateFlow<Checklist?>(null)
    val isLoading = MutableStateFlow(true)
    val newItemCount = MutableStateFlow(0)

    val completableChecklistItems: StateFlow<Map<String, CompletableChecklistItem>> by lazy {
        deriveCompletableChecklistItems()
    }

    val placeholderItemCount: StateFlow<Int> by lazy {
        derivePlaceholderItemCount()
    }

    init {
        observeSelectedDate()
        getDailyChecklistItems()
        getWeeklyChecklistItems()
    }

    /**
     * State derived from [ChecklistItem]s and the [Checklist] for the [_selectedDate]
     * */
    private fun deriveCompletableChecklistItems(): StateFlow<Map<String, CompletableChecklistItem>> {
        return combine(
            _checklistItems,
            _weeklyChecklistItems,
            _dailyChecklistItems,
            _checklist,
            _selectedDate
        ) { items, weeklyItems, dailyItems, checklist, date ->

            // Create a map of the ItemCompletions for the current checklist
            val itemCompletionMap = checklist?.items?.associateBy { it.itemId } ?: emptyMap()

            // Get daily checklist items that were created on or before the selected date and
            // have no endDate, or an endDate that occurs on or after the selected date.
            val filteredDailyItems = dailyItems.values.filter {
                it.date <= Temporal.Date(date.format(LocalDate.Formats.ISO)) &&
                    (it.endDate == null ||
                        it.endDate >= Temporal.Date(date.format(LocalDate.Formats.ISO)))

            }

            // Get weekly checklist items that were created on or before the selected date,
            // have no endDate or an endDate that occurs on or after the selected date, and are
            // set to occur on the dayOfWeek of the selected date.
            val filteredWeeklyItems = weeklyItems.values.filter {
                it.date <= Temporal.Date(date.format(LocalDate.Formats.ISO)) &&
                    (it.endDate == null ||
                        it.endDate >= Temporal.Date(date.format(LocalDate.Formats.ISO))) &&
                    it.weekday == DayOfWeek.valueOf(date.dayOfWeek.name)
            }

            // Create a map of CompletableChecklistItems with all ChecklistItems and their associated ItemCompletion
            // If an ItemCompletion isn't present for a ChecklistItem, build one for it.
            (filteredDailyItems + filteredWeeklyItems + items.values).map { checklistItem ->
                val itemCompletion = itemCompletionMap[checklistItem.id] ?: ItemCompletion.builder()
                    .itemId(checklistItem.id)
                    .completed(false)
                    .deleted(false)
                    .build()

                CompletableChecklistItem(checklistItem, itemCompletion)
            }.associateBy { it.checklistItem.id }

        }.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(),
            initialValue = emptyMap()
        )
    }

    /**
     * The number of placeholder items to display in the checklist.
     * Default is 3 - the number of [ItemCompletion]s in the Checklist with deleted == false,
     * plus [newItemCount]. [newItemCount] is incremented each time the user taps Add New Item
     * */
    private fun derivePlaceholderItemCount(): StateFlow<Int> {
        return combine(
            completableChecklistItems,
            newItemCount
        ) { items, newItemCount ->
            val nonDeletedItems = items.values.filter { !it.itemCompletion.deleted }
            maxOf(0, 3 - nonDeletedItems.count()) + newItemCount
        }.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(),
            initialValue = 0
        )
    }

    /**
     * Observes [_selectedDate] for changes.
     * When it changes, we reset [newItemCount] and fetch the [Checklist] and [ChecklistItem]s
     * for the new date.
     * */
    private fun observeSelectedDate() {
        viewModelScope.launch {
            _selectedDate.collect {
                isLoading.value = true
                resetNewItemCount()
                getChecklistItemsBy(it).await()
                getChecklistBy(it).await()
                isLoading.value = false
            }
        }
    }

    private fun resetNewItemCount() {
        newItemCount.value = 0
    }

    fun incrementNewItemCount() {
        newItemCount.value += 1
    }

    fun decrementNewItemCount() {
        newItemCount.value = maxOf(0, newItemCount.value - 1)
    }

    fun setDate(date: LocalDate) {
        _selectedDate.value = date
    }

    private fun getChecklistBy(selectedDate: LocalDate): Deferred<Unit> {
        return viewModelScope.async {
            _checklist.value = CheckListRequests.getChecklistBy(
                Temporal.Date(
                    selectedDate.format(
                        LocalDate.Formats.ISO
                    )
                )
            )
        }
    }

    // Fetch and store non-recurring items for the selected date
    private fun getChecklistItemsBy(selectedDate: LocalDate): Deferred<Unit> {
        return viewModelScope.async {
            CheckListRequests.listNonRecurringItemsBy(
                Temporal.Date(
                    selectedDate.format(LocalDate.Formats.ISO)
                )
            )?.let { nonRecurringItems ->
                if (nonRecurringItems.isNotEmpty()) {
                    this@ChecklistViewModel._checklistItems.value =
                        nonRecurringItems.associateBy { it.id }
                } else {
                    this@ChecklistViewModel._checklistItems.value = emptyMap()
                }
            }
        }
    }

    private fun getDailyChecklistItems() {
        viewModelScope.launch {
            CheckListRequests.listRecurringItemsBy(
                frequency = ItemFrequency.DAILY
            )?.let { dailyItems ->
                this@ChecklistViewModel._dailyChecklistItems.value =
                    dailyItems.associateBy { it.id }
            }
        }
    }

    private fun getWeeklyChecklistItems() {
        viewModelScope.launch {
            CheckListRequests.listRecurringItemsBy(
                frequency = ItemFrequency.WEEKLY
            )?.let { weeklyItems ->
                this@ChecklistViewModel._weeklyChecklistItems.value =
                    weeklyItems.associateBy { it.id }
            }
        }
    }


    fun add(taskName: String) {
        viewModelScope.launch {
            val owner = AuthSessionModel.getUser().userId
            val date = Temporal.Date(_selectedDate.value.format(LocalDate.Formats.ISO))

            // Build the new ChecklistItem
            val checkListItem = ChecklistItem.builder()
                .owner(owner)
                .title(taskName)
                .frequency(ItemFrequency.NONE)
                .date(date)
                .weekday(DayOfWeek.NONE)
                .build()

            // Build the new ItemCompletion for the new ChecklistItem
            val itemCompletion = ItemCompletion.builder()
                .itemId(checkListItem.id)
                .completed(false)
                .deleted(false)
                .build()

            // Add the new ChecklistItem to the local state
            _checklistItems.value = _checklistItems.value.toMutableMap().apply {
                this[checkListItem.id] = checkListItem
            }

            // Decrement the new item count
            decrementNewItemCount()

            // Create the new ChecklistItem in the db
            CheckListRequests.create(checkListItem)

            // Conditionally, create a new checklist or update the selected checklist
            // with the ItemCompletion for the new ChecklistItem
            when (val currentChecklist = _checklist.value) {
                null -> createChecklist(itemCompletion)
                else -> updateChecklist(currentChecklist, itemCompletion)
            }
        }
    }

    fun delete(itemId: String) {
        val completableItem = completableChecklistItems.value[itemId] ?: return
        viewModelScope.launch {

            // Update the CompletableChecklistItem's itemCompletion: deleted = true
            val updatedCompletableItem = completableItem.copy(
                itemCompletion = completableItem.itemCompletion.copyOfBuilder().deleted(true)
                    .build()
            )

            when (val currentChecklist = _checklist.value) {
                null -> createChecklist(updatedCompletableItem.itemCompletion)
                else -> updateChecklist(
                    currentChecklist,
                    updatedCompletableItem.itemCompletion
                )
            }
        }
    }

    /**
     * Updates [ItemCompletion.completed] for the [ChecklistItem] with the given [itemId],
     * and updates/creates the [Checklist] for the selected date in the DB.
     * */
    fun setItemCompleted(itemId: String, isComplete: Boolean) {
        val completableItem = completableChecklistItems.value[itemId] ?: return

        val updatedItemCompletion = completableItem.itemCompletion.copyOfBuilder()
            .completed(isComplete)
            .build()

        when (val currentChecklist = _checklist.value) {
            null -> createChecklist(updatedItemCompletion)
            else -> updateChecklist(currentChecklist, updatedItemCompletion)
        }
    }

    private fun createChecklist(itemCompletion: ItemCompletion) {
        val date = Temporal.Date(_selectedDate.value.format(LocalDate.Formats.ISO))
        viewModelScope.launch {
            val owner = AuthSessionModel.getUser().userId
            val newChecklist = Checklist.builder()
                .owner(owner)
                .date(date)
                .items(listOf(itemCompletion))
                .build()

            _checklist.value = newChecklist
            CheckListRequests.create(newChecklist)
        }
    }

    fun setTaskTitle(newTitle: String, itemId: String, includeAllFutureInstances: Boolean = false) {
        val completableItem = completableChecklistItems.value[itemId] ?: return
        val updatedChecklistItem = completableItem.checklistItem.copyOfBuilder()
            .title(newTitle)
            .build()
        when {
            updatedChecklistItem.frequency != ItemFrequency.NONE && includeAllFutureInstances -> {
                /* TODO */
            }

            updatedChecklistItem.frequency != ItemFrequency.NONE && !includeAllFutureInstances -> {
                /* TODO */
            }

            else -> {
                _checklistItems.update { currentMap ->
                    currentMap.toMutableMap().apply {
                        this[itemId] = updatedChecklistItem
                    }
                }
                viewModelScope.launch {
                    CheckListRequests.update(updatedChecklistItem)
                }
            }
        }
    }

    fun setItemRecurrence(
        itemId: String,
        frequency: ItemFrequency
    ) {
        // TODO: Remove end date?
        val selectedDate = _selectedDate.value
        val checklistItem = completableChecklistItems.value[itemId]?.checklistItem ?: return

        val updatedChecklistItem = checklistItem.copyOfBuilder().apply {
            endDate(null)
            frequency(frequency)
            weekday(
                when (frequency) {
                    ItemFrequency.WEEKLY -> DayOfWeek.valueOf(selectedDate.dayOfWeek.name)
                    else -> DayOfWeek.NONE
                }
            )
        }.build()

        // Remove the local ChecklistItem from whichever map it was in originally
        listOf(_dailyChecklistItems, _weeklyChecklistItems, _checklistItems).forEach { items ->
            items.update { it - itemId }
        }

        // Add the updated ChecklistItem to the correct map
        when (frequency) {
            ItemFrequency.WEEKLY -> _weeklyChecklistItems
            ItemFrequency.DAILY -> _dailyChecklistItems
            else -> null
        }?.update { it + (itemId to updatedChecklistItem) }

        // Update the ChecklistItem in the database
        viewModelScope.launch {
            CheckListRequests.update(updatedChecklistItem)
        }
    }

    fun removeItemRecurrence(itemId: String) {
        val completableChecklistItem = completableChecklistItems.value[itemId] ?: return

        val endDate = Temporal.Date(_selectedDate.value.format(LocalDate.Formats.ISO))

        val updatedChecklistItem = completableChecklistItem.checklistItem.copyOfBuilder().apply {
            endDate(endDate)
        }.build()

        when (updatedChecklistItem.frequency) {
            ItemFrequency.WEEKLY -> _weeklyChecklistItems
            ItemFrequency.DAILY -> _dailyChecklistItems
            else -> null
        }?.update { currentMap ->
            currentMap.toMutableMap().apply {
                this[itemId] = updatedChecklistItem
            }
        }

        viewModelScope.launch {
            CheckListRequests.update(updatedChecklistItem)
        }
    }

    private fun updateChecklist(
        checklist: Checklist,
        itemCompletion: ItemCompletion
    ) {
        val updatedItemCompletions = checklist.items.toMutableList().apply {
            val index = indexOfFirst { it.itemId == itemCompletion.itemId }
            if (index != -1) {
                this[index] = itemCompletion
            } else {
                add(itemCompletion)
            }
        }

        val updatedChecklist = checklist.copyOfBuilder()
            .items(updatedItemCompletions)
            .build()

        _checklist.value = updatedChecklist

        viewModelScope.launch {
            CheckListRequests.update(updatedChecklist)
        }
    }
}

/**
 * [CompletableChecklistItem] is a data class that contains the [ChecklistItem] and
 * its associated [ItemCompletion].
 * */
data class CompletableChecklistItem(
    val checklistItem: ChecklistItem,
    val itemCompletion: ItemCompletion
)
