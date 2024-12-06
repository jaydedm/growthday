package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.Checklist
import com.amplifyframework.datastore.generated.model.ChecklistItem
import com.amplifyframework.datastore.generated.model.DayOfWeek
import com.amplifyframework.datastore.generated.model.ItemCompletion
import com.amplifyframework.datastore.generated.model.ItemFrequency
import com.growthday.domain.usecase.GetGrowthLoopStepByIdUseCase
import com.growthday.domain.usecase.TrackGrowthLoopStepEventUseCase
import com.growthday.domain.usecase.UpsertGrowthLoopProgressUseCase
import com.growthday.extensions.getLocalDate
import com.growthday.extensions.getLocalEndDate
import com.growthday.models.room.entities.GrowthLoopStepModel
import com.growthday.services.analytics.GrowthLoopEventType
import com.growthday.services.api.requests.CheckListRequests
import com.growthday.utils.getCurrentLocalDate
import dagger.hilt.android.lifecycle.HiltViewModel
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
import javax.inject.Inject

@HiltViewModel
class ChecklistViewModel @Inject constructor(
    private val getGrowthLoopStepByIdUseCase: GetGrowthLoopStepByIdUseCase,
    private val upsertProgressUseCase: UpsertGrowthLoopProgressUseCase,
    private val trackGrowthLoopStepEventUseCase: TrackGrowthLoopStepEventUseCase
) : ViewModel() {
    companion object {
        private val CURRENT_DATE = getCurrentLocalDate()
    }

    private val _selectedDate = MutableStateFlow(CURRENT_DATE)
    private val _checklistItems = MutableStateFlow<Map<String, ChecklistItem>>(emptyMap())
    private val _dailyChecklistItems = MutableStateFlow<Map<String, ChecklistItem>>(emptyMap())
    private val _checklist = MutableStateFlow<Checklist?>(null)
    private val _newItemCount = MutableStateFlow(0)

    val isLoading = MutableStateFlow(true)
    val isCelebrationModalPresented = MutableStateFlow(false)
    val completableChecklistItems: StateFlow<Map<String, CompletableChecklistItem>> by lazy {
        deriveCompletableChecklistItems()
    }

    val placeholderItemCount: StateFlow<Int> by lazy {
        derivePlaceholderItemCount()
    }

    init {
        observeSelectedDate()
        getDailyChecklistItems()
    }

    /**
     * State derived from [ChecklistItem]s and the [Checklist] for the [_selectedDate]
     * */
    private fun deriveCompletableChecklistItems(): StateFlow<Map<String, CompletableChecklistItem>> {
        return combine(
            _checklistItems,
            _dailyChecklistItems,
            _checklist,
            _selectedDate
        ) { items, dailyItems, checklist, date ->

            // Create a map of the ItemCompletions for the current checklist
            val itemCompletionMap = checklist?.items?.associateBy { it.itemId } ?: emptyMap()

            // Get daily checklist items that were created on or before the selected date and
            // have no endDate, or an endDate that occurs after the selected date.
            val filteredDailyItems = dailyItems.values.filter {
                it.getLocalDate() <= date &&
                    (it.getLocalEndDate() == null ||
                        it.getLocalEndDate()?.let { endDate -> endDate > date } == true)

            }.sortedBy { it.createdAt }

            val sortedNonRecurringItems = items.values.sortedBy { it.createdAt }

            // Create a map of CompletableChecklistItems with all ChecklistItems and their associated ItemCompletion
            // If an ItemCompletion isn't present for a ChecklistItem, build one for it.
            (filteredDailyItems + sortedNonRecurringItems).map { checklistItem ->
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
     * plus [_newItemCount]. [_newItemCount] is incremented each time the user taps Add New Item
     * */
    private fun derivePlaceholderItemCount(): StateFlow<Int> {
        return combine(
            completableChecklistItems,
            _newItemCount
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
     * When it changes, we reset [_newItemCount] and fetch the [Checklist] and [ChecklistItem]s
     * for the new date.
     * */
    private fun observeSelectedDate() {
        viewModelScope.launch {
            _selectedDate.collect {
                isLoading.value = true
                resetNewItemCount()
                getDailyChecklistItems()
                getChecklistItemsBy(it).await()
                getChecklistBy(it).await()
                isLoading.value = false
            }
        }
    }

    private fun resetNewItemCount() {
        _newItemCount.value = 0
    }

    fun incrementNewItemCount() {
        _newItemCount.value += 1
    }

    fun decrementNewItemCount() {
        _newItemCount.value = maxOf(0, _newItemCount.value - 1)
    }

    fun setDate(date: LocalDate) {
        _selectedDate.value = date
    }

    private fun getChecklistBy(selectedDate: LocalDate): Deferred<Unit> {
        return viewModelScope.async {
            _checklist.value = CheckListRequests.getChecklistBy(selectedDate)
        }
    }

    // Fetch and store non-recurring items for the selected date
    private fun getChecklistItemsBy(selectedDate: LocalDate): Deferred<Unit> {
        return viewModelScope.async {
            CheckListRequests.listNonRecurringItemsBy(selectedDate)?.let { nonRecurringItems ->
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

    fun add(
        taskName: String,
        growthLoopStepId: String? = null
    ) {
        viewModelScope.launch {
            val owner = AuthSessionModel.getUser().userId
            val dateString = _selectedDate.value.format(LocalDate.Formats.ISO)

            // Build the new ChecklistItem
            val checkListItem = ChecklistItem.builder()
                .owner(owner)
                .title(taskName)
                .frequency(ItemFrequency.NONE)
                .date(dateString)
                .weekday(DayOfWeek.NONE)
                .build()

            // Build the new ItemCompletion for the new ChecklistItem
            val itemCompletion = ItemCompletion.builder()
                .itemId(checkListItem.id)
                .completed(false)
                .deleted(false)
                .build()

            growthLoopStepId?.let {
                if (_checklistItems.value.isEmpty()) {
                    trackGrowthLoopStepEventUseCase.invoke(
                        cardId = it,
                        eventType = GrowthLoopEventType.TASK_STARTED
                    )
                }
            }

            // Add the new ChecklistItem to the local state
            _checklistItems.value = _checklistItems.value.toMutableMap().apply {
                this[checkListItem.id] = checkListItem
            }

            // Decrement the new item count
            decrementNewItemCount()

            // Create the new ChecklistItem in the db
            val result = CheckListRequests.create(checkListItem)

            // Add the new ChecklistItem to the local state
            _checklistItems.value = _checklistItems.value.toMutableMap().apply {
                this[checkListItem.id] = result ?: checkListItem
            }

            // Conditionally, create a new checklist or update the selected checklist
            // with the ItemCompletion for the new ChecklistItem
            when (val currentChecklist = _checklist.value) {
                null -> createChecklist(itemCompletion)
                else -> updateChecklist(currentChecklist, itemCompletion)
            }
        }
    }

    fun delete(itemId: String, includeAllFutureInstances: Boolean = false) {
        val completableItem = completableChecklistItems.value[itemId] ?: return
        val checklistItem = completableItem.checklistItem

        val deletedItemCompletion = completableItem.itemCompletion.copyOfBuilder()
            .deleted(true)
            .build()

        upsertChecklist(deletedItemCompletion)

        if (includeAllFutureInstances) {
            val deletedChecklistItem = checklistItem.copyOfBuilder()
                .endDate(_selectedDate.value.format(LocalDate.Formats.ISO))
                .build()

            _dailyChecklistItems.update { currentMap ->
                currentMap.toMutableMap().apply {
                    this[checklistItem.id] = deletedChecklistItem
                }
            }
            viewModelScope.launch {
                CheckListRequests.update(deletedChecklistItem)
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

        upsertChecklist(updatedItemCompletion)
    }

    private fun createChecklist(itemCompletion: ItemCompletion) {
        val dateString = _selectedDate.value.format(LocalDate.Formats.ISO)
        viewModelScope.launch {
            val owner = AuthSessionModel.getUser().userId
            val newChecklist = Checklist.builder()
                .owner(owner)
                .date(dateString)
                .items(listOf(itemCompletion))

            if (itemCompletion.completed) {
                newChecklist.started(true)
            }

            newChecklist.build().apply {
                _checklist.value = this
                CheckListRequests.create(this)
            }
        }
    }

    fun changeTaskTitle(
        newTitle: String,
        itemId: String,
        includeAllFutureInstances: Boolean = false
    ) {
        val completableItem = completableChecklistItems.value[itemId] ?: return
        val checklistItem = completableItem.checklistItem

        when {
            checklistItem.frequency != ItemFrequency.NONE && includeAllFutureInstances -> {
                renameFutureInstances(completableItem, newTitle)
            }

            checklistItem.frequency != ItemFrequency.NONE && !includeAllFutureInstances -> {
                renameSingleRecurringInstance(completableItem, newTitle)
            }

            else -> {
                renameNonRecurringTask(completableItem, newTitle)
            }
        }
    }

    // Updates the title of a recurring ChecklistItem for today and all future days
    private fun renameFutureInstances(completableItem: CompletableChecklistItem, newTitle: String) {
        val checklistItem = completableItem.checklistItem
        val oldItemCompletion = completableItem.itemCompletion
        val dateString = _selectedDate.value.format(LocalDate.Formats.ISO)

        val oldRecurringItem = checklistItem.copyOfBuilder()
            .endDate(_selectedDate.value.format(LocalDate.Formats.ISO))
            .build()

        // Create a new recurring ChecklistItem with the newTitle and the same frequency as
        // the old recurring item. From this day forward, this item will appear on the checklist instead.
        val newRecurringItem = ChecklistItem.builder()
            .owner(oldRecurringItem.owner)
            .title(newTitle)
            .frequency(oldRecurringItem.frequency)
            .date(dateString)
            .weekday(oldRecurringItem.weekday)
            .build()

        // Create a new ItemCompletion for the new recurring item - used
        // to retain completion status from the old recurring item.
        val newItemCompletion = oldItemCompletion.copyOfBuilder()
            .itemId(newRecurringItem.id)
            .build()


        // Update the checklist with the ItemCompletion for the new ChecklistItem.
        upsertChecklist(newItemCompletion)

        // Update the local state with the old recurring item and the new recurring item.
        _dailyChecklistItems.update { currentMap ->
            currentMap.toMutableMap().apply {
                this[checklistItem.id] = oldRecurringItem
                this[newRecurringItem.id] = newRecurringItem
            }
        }

        // Update the database with the old recurring item and create the new recurring item.
        viewModelScope.launch {
            CheckListRequests.update(oldRecurringItem)
            CheckListRequests.create(newRecurringItem)
        }
    }

    private fun renameSingleRecurringInstance(
        completableItem: CompletableChecklistItem,
        newTitle: String
    ) {
        val oldChecklistItem = completableItem.checklistItem
        val dateString = _selectedDate.value.format(LocalDate.Formats.ISO)

        // Set the ItemCompletion for the recurring item to deleted = true; this removes the ChecklistItem from
        // today's checklist, but allows it to appear on the checklist for future dates.
        val oldItemCompletion = completableItem.itemCompletion.copyOfBuilder()
            .deleted(true)
            .build()

        // Create a new non-recurring ChecklistItem with the new title - this will
        // replace the old recurring ChecklistItem for selected date's checklist only.
        val newChecklistItem = ChecklistItem.builder()
            .owner(oldChecklistItem.owner)
            .title(newTitle)
            .frequency(ItemFrequency.NONE)
            .date(dateString)
            .weekday(DayOfWeek.NONE)
            .build()

        val newItemCompletion = ItemCompletion.builder()
            .itemId(newChecklistItem.id)
            .completed(oldItemCompletion.completed)
            .deleted(false)
            .build()

        // Update the local state with the deleted ItemCompletion for the recurring checklist item
        upsertChecklist(oldItemCompletion)
        upsertChecklist(newItemCompletion)

        // Update the local state with the new non-recurring ChecklistItem
        _checklistItems.update { currentMap ->
            currentMap.toMutableMap().apply {
                this[newChecklistItem.id] = newChecklistItem
            }
        }

        // Create the new non-recurring ChecklistItem in the database
        viewModelScope.launch {
            CheckListRequests.create(newChecklistItem)
        }
    }

    private fun renameNonRecurringTask(
        completableItem: CompletableChecklistItem,
        newTitle: String
    ) {
        val checklistItem = completableItem.checklistItem

        val updatedNonRecurringItem = checklistItem.copyOfBuilder().title(newTitle)
            .build()
        _checklistItems.update { currentMap ->
            currentMap.toMutableMap().apply {
                this[checklistItem.id] = updatedNonRecurringItem
            }
        }
        viewModelScope.launch {
            val result = CheckListRequests.update(updatedNonRecurringItem)
            _checklistItems.update { currentMap ->
                currentMap.toMutableMap().apply {
                    this[checklistItem.id] = result ?: updatedNonRecurringItem
                }
            }
        }
    }

    fun setItemRecurrence(
        itemId: String,
        frequency: ItemFrequency
    ) {
        val checklistItem = completableChecklistItems.value[itemId]?.checklistItem ?: return

        val updatedChecklistItem = checklistItem.copyOfBuilder().apply {
            frequency(frequency)
        }.build()

        // Remove the local ChecklistItem from whichever map it was in originally
        listOf(_dailyChecklistItems, _checklistItems).forEach { items ->
            items.update { it - itemId }
        }

        // Add the updated ChecklistItem to the correct map
        when (frequency) {
            ItemFrequency.DAILY -> _dailyChecklistItems
            else -> null
        }?.update { it + (itemId to updatedChecklistItem) }

        // Update the ChecklistItem in the database
        viewModelScope.launch {
            CheckListRequests.update(updatedChecklistItem)
        }
    }

    fun removeItemRecurrence(itemId: String) {
        val completableItem = completableChecklistItems.value[itemId] ?: return
        val dateString = _selectedDate.value.format(LocalDate.Formats.ISO)
        val recurringItem = completableItem.checklistItem.copyOfBuilder().apply {
            endDate(_selectedDate.value.format(LocalDate.Formats.ISO))
        }.build()

        val nonRecurringCopy = ChecklistItem.builder()
            .owner(recurringItem.owner)
            .title(recurringItem.title)
            .frequency(ItemFrequency.NONE)
            .date(dateString)
            .weekday(DayOfWeek.NONE)
            .build()

        val itemCompletionCopy = ItemCompletion.builder()
            .itemId(nonRecurringCopy.id)
            .completed(completableItem.itemCompletion.completed)
            .deleted(false)
            .build()

        _dailyChecklistItems.update { currentMap ->
            currentMap.toMutableMap().apply {
                this[itemId] = recurringItem
            }
        }

        _checklistItems.update { currentMap ->
            currentMap.toMutableMap().apply {
                this[nonRecurringCopy.id] = nonRecurringCopy
            }
        }

        upsertChecklist(itemCompletionCopy)

        viewModelScope.launch {
            CheckListRequests.update(recurringItem)
            CheckListRequests.create(nonRecurringCopy)
        }
    }

    private fun updateChecklist(
        checklist: Checklist,
        itemCompletion: ItemCompletion
    ) {
        val checklistStarted = checklist.started ?: false
        val checklistCompleted = checklist.completed ?: false

        val updatedItemCompletions = checklist.items.toMutableList().apply {
            val index = indexOfFirst { it.itemId == itemCompletion.itemId }
            if (index != -1) {
                this[index] = itemCompletion
            } else {
                add(itemCompletion)
            }
        }

        var updatedChecklist = checklist.copyOfBuilder()
            .items(updatedItemCompletions)
            .build()

        // If the Checklist.started is currently false, and the user has completed an item, set started to true
        if (!checklistStarted && itemCompletion.completed) {
            updatedChecklist = updatedChecklist.copyOfBuilder().apply {
                started(true)
            }.build()
        }

        // The first time a user completes 3 items on their checklist, the checklist for that date is updated with
        // Checklist.complete = true, and we present the celebration modal.
        // The celebration modal should not be shown again for checklists that have previously been "completed"
        val completedItemCount = updatedChecklist.items.count { it.completed && !it.deleted }
        if (!checklistCompleted && completedItemCount == 3) {
            updatedChecklist = updatedChecklist.copyOfBuilder().apply {
                completed(true)
            }.build()
            isCelebrationModalPresented.value = true
        }

        _checklist.value = updatedChecklist
        viewModelScope.launch {
            CheckListRequests.update(updatedChecklist)
        }
    }

    private fun upsertChecklist(itemCompletion: ItemCompletion) {
        when (val currentChecklist = _checklist.value) {
            null -> createChecklist(itemCompletion)
            else -> updateChecklist(
                currentChecklist, itemCompletion
            )
        }
    }

    suspend fun upsertGrowthLoopProgress(stepId: String) {
        val step: GrowthLoopStepModel? = getGrowthLoopStepByIdUseCase.invoke(stepId)
        if (step != null && step.completeTime != null) return
        upsertProgressUseCase.invoke(stepId)
        trackGrowthLoopStepEventUseCase.invoke(
            cardId = stepId,
            eventType = GrowthLoopEventType.TASK_COMPLETED
        )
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
