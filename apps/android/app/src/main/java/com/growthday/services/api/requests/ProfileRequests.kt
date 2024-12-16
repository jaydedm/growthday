package com.growthday.services.api.requests

import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.UserProfile
import com.google.gson.reflect.TypeToken
import com.growthday.models.AuthSessionModel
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

suspend fun hasOnboarded(): Boolean {
    val owner = AuthSessionModel.getUser().userId
    val queryDocument = """
    query GetUserProfile(${'$'}owner: String!) {
        getUserProfile(owner: ${'$'}owner) {
            attributes {
                intents
            }
        }
    }
    """.trimIndent()

    val responseType = object : TypeToken<GetUserProfile>() {}.type
    val request = SimpleGraphQLRequest<GetUserProfile>(
        queryDocument,
        mapOf("owner" to owner),
        responseType,
        GsonVariablesSerializer()
    )

    val query = GrowthDayAPI.query(request)
    return query?.getUserProfile?.attributes?.intents?.isNotEmpty() == true
}

data class GetUserProfile(
    val getUserProfile: UserProfileData
)

data class UserProfileData(
    val attributes: Attributes?
)

data class Attributes(
    val intents: List<String>?
)
