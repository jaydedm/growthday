package com.growthday.utils

import com.amplifyframework.datastore.generated.model.ChecklistItem
import com.amplifyframework.datastore.generated.model.DayOfWeek
import com.amplifyframework.datastore.generated.model.ItemCompletion
import com.amplifyframework.datastore.generated.model.ItemFrequency
import com.growthday.models.ChecklistItemType
import com.growthday.models.state.CombinedChecklistItem
import kotlinx.datetime.LocalDate
import kotlinx.datetime.format

fun getRequiredPlaceholderChecklistItems(
    owner: String,
    count: Int,
    date: LocalDate
): List<CombinedChecklistItem> {
    val placeholderItems = (0 until count).map { index ->
        val placeholderItem = ChecklistItem.builder()
            .owner(owner)
            .title("")
            .frequency(ItemFrequency.NONE)
            .date(date.format(LocalDate.Formats.ISO))
            .weekday(DayOfWeek.NONE)
            .build()

        CombinedChecklistItem(
            id = placeholderItem.id,
            itemType = ChecklistItemType.PLACEHOLDER,
            item = placeholderItem,
            itemCompletion = ItemCompletion.builder()
                .itemId(placeholderItem.id)
                .completed(false)
                .deleted(false)
                .build()
        )
    }
    return placeholderItems
}
