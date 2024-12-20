package com.growthday.models.state

import com.amplifyframework.datastore.generated.model.Checklist
import com.amplifyframework.datastore.generated.model.ChecklistItem
import com.amplifyframework.datastore.generated.model.ItemCompletion
import com.growthday.models.ChecklistItemType

data class ChecklistUIState(
    val isCelebrationModalPresented: Boolean = false,
    val focusedItemId: String? = null
)


/**
 * Because ChecklistItem status is stored in ItemCompletions found in the,
 * Checklist model, we need a way to combine all related checklist item data
 * for each item locally.
 * [CombinedChecklistItem] Combines the ChecklistItem, it's corresponding ItemCompletion
 * for the current checklist, and the type of item (REAL or PLACEHOLDER)
 * */
data class CombinedChecklistItem(
    val id: String,
    var item: ChecklistItem,
    var itemCompletion: ItemCompletion,
    var itemType: ChecklistItemType
)

sealed interface ChecklistState {
    data object Loading : ChecklistState
    data object Error : ChecklistState
    data class Data(
        val dataState: ChecklistDataState = ChecklistDataState.Loading,
        val uiState: ChecklistUIState = ChecklistUIState(),
    ) : ChecklistState
}

sealed interface ChecklistDataState {
    data object Loading : ChecklistDataState
    data object Error : ChecklistDataState
    data class Data(
        val checklist: Checklist?,
        val items: List<CombinedChecklistItem>
    ) : ChecklistDataState
}
