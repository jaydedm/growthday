package com.growthday.services.api.queries

import com.amplifyframework.api.aws.SelectionSet
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.datastore.generated.model.ChallengeProgress
import com.growthday.models.AuthSessionModel
import com.growthday.services.api.CustomQueryOperation
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.ModelSortDirection

suspend fun listChallengeProgressByOwnerAndEndTime(
    limit: Int = 1000,
    nextToken: String? = null,
    sortDirection: ModelSortDirection = ModelSortDirection.DESC,
): PaginatedResult<ChallengeProgress>? {
    val user = AuthSessionModel.getUser()
    val req = GrowthDayAPI.buildBaseCustomListRequest<ChallengeProgress>().newBuilder()
        .operation(CustomQueryOperation.LIST_CHALLENGE_PROGRESS_BY_OWNER_AND_END_TIME)
        .variable("owner", "String!", user.userId)
        .variable("limit", "Int", limit)
        .variable("nextToken", "String", nextToken)
        .variable("sortDirection", "ModelSortDirection", sortDirection.name)
        .selectionSet(
            SelectionSet(
                " ",
                hashSetOf(
                    SelectionSet("nextToken"),
                    SelectionSet(
                        "items",
                        hashSetOf(
                            SelectionSet("id"),
                            SelectionSet("entityId"),
                            SelectionSet("startTime"),
                            SelectionSet("endTime"),
                            SelectionSet("completeTime"),
                            SelectionSet("coinsEarned"),
                            SelectionSet("owner"),
                            SelectionSet("createdAt"),
                            SelectionSet("updatedAt"),
                            SelectionSet(
                                "children",
                                hashSetOf(
                                    SelectionSet("id"),
                                    SelectionSet("startTime"),
                                    SelectionSet("completeTime"),
                                    SelectionSet("entityId"),
                                    SelectionSet("coinsEarned"),
                                    SelectionSet(
                                        "children",
                                        hashSetOf(
                                            SelectionSet("id"),
                                            SelectionSet("completeTime"),
                                            SelectionSet("entityId")
                                        )
                                    )
                                )
                            )
                        )
                    )
                )
            )
        )
        .build<PaginatedResult<ChallengeProgress>>()
    return GrowthDayAPI.query(req)
}
