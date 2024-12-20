package com.growthday.domain.repository

import com.amplifyframework.datastore.generated.model.Checklist
import com.amplifyframework.datastore.generated.model.ChecklistItem
import com.amplifyframework.datastore.generated.model.ItemFrequency
import kotlinx.datetime.LocalDate

interface ChecklistRepository {
    suspend fun getChecklistItemsBy(frequency: ItemFrequency): List<ChecklistItem>
    suspend fun getChecklistItemsBy(date: LocalDate): List<ChecklistItem>
    suspend fun getChecklistBy(date: LocalDate): Checklist?
}
