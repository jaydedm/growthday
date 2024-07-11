package com.growthday.growthday.services.api.requests

import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.datastore.generated.model.EntityLike
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.services.api.CustomQueryOperation
import com.growthday.growthday.services.api.GrowthDayAPI

suspend fun listEntityLikeByEntityIdAndUserProfileId(entityId: String): List<EntityLike>? {
    val userId = AuthSessionModel.getUser().userId
    val input = ModelIDKeyConditionInput(userId)
    var build = GrowthDayAPI.buildBaseCustomListRequest<EntityLike>().newBuilder()
        .operation(CustomQueryOperation.LIST_ENTITY_LIKE_BY_ENTITY_ID_AND_USER_PROFILE_ID)
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .variable("entityId", "ID!", entityId)
        .variable("userProfileId", "ModelIDKeyConditionInput", input)
        .build<PaginatedResult<EntityLike>>()
    val req = build

    return GrowthDayAPI.query(req)?.items?.toList()
}

data class ModelIDKeyConditionInput(
    val beginsWith: String
)
