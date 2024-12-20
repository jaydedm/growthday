package com.growthday.services.repository

import com.amplifyframework.datastore.generated.model.Checklist
import com.amplifyframework.datastore.generated.model.ChecklistItem
import com.amplifyframework.datastore.generated.model.ItemFrequency
import com.growthday.domain.repository.ChecklistRepository
import com.growthday.services.api.requests.CheckListRequests
import kotlinx.datetime.LocalDate
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class ChecklistRepositoryImpl @Inject constructor() : ChecklistRepository {
    override suspend fun getChecklistItemsBy(frequency: ItemFrequency): List<ChecklistItem> {
        return try {
            CheckListRequests.listRecurringItemsBy(frequency)
        } catch (e: Exception) {
            return emptyList()
        }
    }

    override suspend fun getChecklistItemsBy(date: LocalDate): List<ChecklistItem> {
        return try {
            CheckListRequests.listNonRecurringItemsBy(date)
        } catch (e: Exception) {
            return emptyList()
        }
    }

    override suspend fun getChecklistBy(date: LocalDate): Checklist? {
        return try {
            CheckListRequests.getChecklistBy(date)
        } catch (e: Exception) {
            null
        }
    }
}
