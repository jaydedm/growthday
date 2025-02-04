package com.growthday.domain.usecase

import com.amplifyframework.datastore.generated.model.ItemCompletion
import com.amplifyframework.datastore.generated.model.ItemFrequency
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.domain.repository.ChecklistRepository
import com.growthday.extensions.getLocalDate
import com.growthday.extensions.getLocalEndDate
import com.growthday.models.ChecklistItemType
import com.growthday.models.state.ChecklistDataState
import com.growthday.models.state.CombinedChecklistItem
import com.growthday.services.api.response.Response
import com.growthday.utils.getRequiredPlaceholderChecklistItems
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import kotlinx.datetime.LocalDate
import javax.inject.Inject
import kotlin.collections.sortedBy

class PrepareChecklistForDateUseCase @Inject constructor(
    private val checklistRepository: ChecklistRepository,
) {
    fun invoke(date: LocalDate): Flow<Response<ChecklistDataState>> = flow {
        emit(Response.Loading)
        val owner = Amplify.Auth.getCurrentUser().userId
        val checklist = checklistRepository.getChecklistBy(date)
        val itemCompletionMap = checklist?.items?.associateBy { it.itemId } ?: emptyMap()
        val checklistItems = checklistRepository.getChecklistItemsBy(date).sortedBy { it.createdAt }
        val dailyItems = checklistRepository.getChecklistItemsBy(ItemFrequency.DAILY)

        val activeDailyItems = dailyItems.filter {
            it.getLocalDate() <= date &&
                (it.getLocalEndDate() == null ||
                    it.getLocalEndDate()?.let { endDate -> endDate > date } == true)

        }.sortedBy { it.createdAt }

        val combinedItems = (activeDailyItems + checklistItems).map { item ->
            CombinedChecklistItem(
                id = item.id,
                itemType = ChecklistItemType.REAL,
                item = item,
                itemCompletion = itemCompletionMap[item.id] ?: ItemCompletion.builder()
                    .itemId(item.id)
                    .completed(false)
                    .deleted(false)
                    .build(),
            )
        }

        val nonDeletedItems = combinedItems.filter { it.itemCompletion.deleted == false }
        val requiredPlaceholderCount = maxOf(0, 3 - nonDeletedItems.count())
        val placeholderItems =
            getRequiredPlaceholderChecklistItems(owner, requiredPlaceholderCount, date)
        emit(
            Response.Success(
                ChecklistDataState.Data(
                    checklist = checklist,
                    items = (nonDeletedItems + placeholderItems),
                )
            )
        )
    }
}
