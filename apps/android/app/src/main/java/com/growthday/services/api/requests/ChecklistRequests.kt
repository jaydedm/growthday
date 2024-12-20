package com.growthday.services.api.requests

import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.datastore.generated.model.Checklist
import com.amplifyframework.datastore.generated.model.ChecklistItem
import com.amplifyframework.datastore.generated.model.DayOfWeek
import com.amplifyframework.datastore.generated.model.ItemCompletion
import com.amplifyframework.datastore.generated.model.ItemFrequency
import com.growthday.models.AuthSessionModel
import com.growthday.services.api.CustomQueryOperation
import com.growthday.services.api.GrowthDayAPI
import kotlinx.datetime.LocalDate
import kotlinx.datetime.format

object CheckListRequests {
    suspend fun getChecklistBy(date: LocalDate): Checklist? {
        val owner = AuthSessionModel.getUser().userId
        val dateString = date.format(LocalDate.Formats.ISO)
        val document = """
            query GetChecklist(
                ${'$'}owner: String!,
                ${'$'}date: String!
            ) {
                checklist: getChecklist(owner: ${'$'}owner, date: ${'$'}date) {
                    started
                    completed
                    owner
                    date
                    items {
                      completed
                      deleted
                      itemId
                      order
                    }
                }
            }
        """.trimIndent()

        val variables = mapOf(
            "owner" to owner,
            "date" to dateString
        )

        val req = SimpleGraphQLRequest<ChecklistResponse>(
            document,
            variables,
            ChecklistResponse::class.java,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.query(req)?.checklist
    }

    suspend fun listRecurringItemsBy(
        frequency: ItemFrequency
    ): List<ChecklistItem> {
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
        return GrowthDayAPI.query(req)?.items?.toList() ?: emptyList()
    }

    suspend fun listNonRecurringItemsBy(date: LocalDate): List<ChecklistItem> {
        val owner = AuthSessionModel.getUser().userId
        val req = GrowthDayAPI.buildBaseCustomListRequest<ChecklistItem>().newBuilder()
            .operation(CustomQueryOperation.LIST_CHECKLIST_ITEM_BY_OWNER_AND_DATE)
            .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
            .variable("owner", "String!", owner)
            .variable(
                "date", "ModelStringKeyConditionInput", mapOf(
                    "eq" to date.format(LocalDate.Formats.ISO)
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

        return GrowthDayAPI.query(req)?.items?.toList() ?: emptyList()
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
}

data class UpdateChecklistItemInput(
    val date: String,
    val endDate: String?,
    val frequency: ItemFrequency?,
    val id: String,
    val title: String?,
    val weekday: DayOfWeek?
)

data class UpdateChecklistInput(
    val completed: Boolean? = false,
    val date: String,
    val items: List<ItemCompletion>? = null,
    val owner: String,
    val started: Boolean? = false
)

data class ChecklistResponse(
    val checklist: Checklist?
)
