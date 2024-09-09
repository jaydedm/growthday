package com.growthday.services.api.requests


import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.api.graphql.model.ModelQuery
import com.amplifyframework.core.model.temporal.Temporal.Date
import com.amplifyframework.datastore.generated.model.Checklist
import com.amplifyframework.datastore.generated.model.ChecklistItem
import com.amplifyframework.datastore.generated.model.DayOfWeek
import com.amplifyframework.datastore.generated.model.ItemCompletion
import com.amplifyframework.datastore.generated.model.ItemFrequency
import com.growthday.models.AuthSessionModel
import com.growthday.services.api.CustomQueryOperation
import com.growthday.services.api.GrowthDayAPI

object CheckListRequests {

    suspend fun getChecklistBy(date: Date): Checklist? {
        val owner = AuthSessionModel.getUser().userId
        val req = (ModelQuery.list(Checklist::class.java) as AppSyncGraphQLRequest).newBuilder()
            .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
            .variable(
                "date", "ModelStringKeyConditionInput", mapOf(
                    "beginsWith" to date.format()
                )
            )
            .variable("owner", "String!", owner)
            .build<PaginatedResult<Checklist>>()

        return GrowthDayAPI.query(req)?.items?.firstOrNull()
    }

    suspend fun listRecurringItemsBy(
        frequency: ItemFrequency
    ): List<ChecklistItem>? {
        val owner = AuthSessionModel.getUser().userId

        val frequencyWeekdayBeginsWith = mapOf(
            "beginsWith" to mapOf(
                "frequency" to frequency
            )
        )

        val req = GrowthDayAPI.buildBaseCustomListRequest<ChecklistItem>().newBuilder()
            .operation(CustomQueryOperation.LIST_CHECKLIST_ITEM_BY_OWNER_AND_FREQUENCY_AND_WEEKDAY)
            .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
            .variable("owner", "String!", owner)
            .variable(
                "frequencyWeekday",
                "ModelChecklistItemChecklistItemsByOwnerAndFrequencyAndWeekdayCompositeKeyConditionInput",
                frequencyWeekdayBeginsWith
            )
            .build<PaginatedResult<ChecklistItem>>()
        return GrowthDayAPI.query(req)?.items?.toList()
    }

    suspend fun listNonRecurringItemsBy(date: Date): List<ChecklistItem>? {
        val owner = AuthSessionModel.getUser().userId
        val req = GrowthDayAPI.buildBaseCustomListRequest<ChecklistItem>().newBuilder()
            .operation(CustomQueryOperation.LIST_CHECKLIST_ITEM_BY_OWNER_AND_DATE)
            .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
            .variable("owner", "String!", owner)
            .variable(
                "date", "ModelStringKeyConditionInput", mapOf(
                    "beginsWith" to date.format()
                )
            )
            .variable(
                "filter", "ModelChecklistItemFilterInput",
                mapOf(
                    "frequency" to mapOf("eq" to ItemFrequency.NONE),
                    "weekday" to mapOf("eq" to DayOfWeek.NONE)
                )
            )
            .build<PaginatedResult<ChecklistItem>>()

        return GrowthDayAPI.query(req)?.items?.toList()
    }

    suspend fun create(checkListItem: ChecklistItem): ChecklistItem? {
        val req = (ModelMutation.create(checkListItem) as AppSyncGraphQLRequest).newBuilder()
            .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
            .build<ChecklistItem>()
        return GrowthDayAPI.mutate(req)
    }

    suspend fun create(checkList: Checklist): Checklist? {
        val req = (ModelMutation.create(checkList) as AppSyncGraphQLRequest).newBuilder()
            .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
            .build<Checklist>()
        return GrowthDayAPI.mutate(req)
    }

    suspend fun update(checkList: Checklist): Checklist? {
        val owner = AuthSessionModel.getUser().userId
        val input = UpdateChecklistInput(
            completed = checkList.completed,
            date = checkList.date,
            items = checkList.items,
            owner = owner,
            started = checkList.started
        )
        val req = (ModelMutation.update(checkList) as AppSyncGraphQLRequest).newBuilder()
            .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
            .variable(
                "input", "UpdateChecklistInput!",
                input
            )
            .build<Checklist>()
        return GrowthDayAPI.mutate(req)
    }

    suspend fun update(checkListItem: ChecklistItem): ChecklistItem? {
        val input = UpdateChecklistItemInput(
            date = checkListItem.date,
            endDate = checkListItem.endDate,
            frequency = checkListItem.frequency,
            id = checkListItem.id,
            title = checkListItem.title,
            weekday = checkListItem.weekday
        )
        val req = (ModelMutation.update(checkListItem) as AppSyncGraphQLRequest).newBuilder()
            .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
            .variable("input", "UpdateChecklistItemInput!", input)
            .build<ChecklistItem>()
        return GrowthDayAPI.mutate(req)
    }

    // TODO: Remove - not using
    suspend fun delete(checkList: Checklist): Checklist? {
        val input = UpdateChecklistInput(
            completed = checkList.completed,
            date = checkList.date,
            items = checkList.items,
            owner = checkList.owner,
            started = checkList.started
        )
        val req = (ModelMutation.delete(checkList) as AppSyncGraphQLRequest).newBuilder()
            .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
            .variable(
                "input", "DeleteChecklistInput!",
                input
            )
            .build<Checklist>()
        return GrowthDayAPI.mutate(req)
    }
}

data class UpdateChecklistItemInput(
    val date: Date?,
    val endDate: Date?,
    val frequency: ItemFrequency?,
    val id: String,
    val title: String?,
    val weekday: DayOfWeek?
)

data class UpdateChecklistInput(
    val completed: Boolean? = false,
    val date: Date,
    val items: List<ItemCompletion>? = null,
    val owner: String,
    val started: Boolean? = false
)
