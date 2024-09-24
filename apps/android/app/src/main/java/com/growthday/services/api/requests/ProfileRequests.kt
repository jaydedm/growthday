package com.growthday.services.api.requests

import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.services.api.CustomQueryOperation
import com.growthday.services.api.GrowthDayAPI

suspend fun listUserProfile(
    publicProfileId: String,
): PaginatedResult<UserProfile>? {
    val req = GrowthDayAPI.buildBaseCustomListRequest<UserProfile>().newBuilder()
        .operation(CustomQueryOperation.LIST_USER_PROFILE_BY_PUBLIC_PROFILE_ID)
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .variable("publicProfileId", "String!", publicProfileId)
        .build<PaginatedResult<UserProfile>>()
    return GrowthDayAPI.query(req)
}
