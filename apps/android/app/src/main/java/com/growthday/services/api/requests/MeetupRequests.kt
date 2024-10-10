package com.growthday.services.api.requests

import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.aws.SelectionSet
import com.amplifyframework.api.graphql.GraphQLRequest
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.api.graphql.model.ModelSubscription
import com.amplifyframework.datastore.generated.model.EndMeetupResponse
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.JoinMeetupResponse
import com.amplifyframework.datastore.generated.model.SocialProof
import com.amplifyframework.datastore.generated.model.StartMeetupResponse
import com.google.gson.reflect.TypeToken
import com.growthday.models.Meetup
import com.growthday.services.api.GrowthDayAPI

suspend fun listMeetups(
    nextToken: String? = null,
    limit: Int,
): List<Meetup>? {
    val operationName = "listEntityByEntityTypeAndPublishAt"
    val document = """
        query ListMeetups(${'$'}entityType: EntityType!, ${'$'}nextToken: String = null) {
            $operationName(entityType: ${'$'}entityType, sortDirection: DESC, limit: $limit, nextToken: ${'$'}nextToken) {
                nextToken
                items {
                    title
                    description
                    slugId
                    startTime
                    duration
                    authorPublicProfileId
                    liveState
                    images {
                        url
                        imageType
                    }
                    assets {
                        items {
                            id
                            assetType
                            locator
                        }
                    }
                }
            }
        }
    """.trimIndent()

    val variables = mutableMapOf<String, Any?>(
        "entityType" to EntityType.MEETUP.name,
        "nextToken" to nextToken
    )

    val request = SimpleGraphQLRequest<List<Meetup>>(
        document,
        variables,
        object : com.google.common.reflect.TypeToken<List<Meetup>>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)
}

suspend fun joinMeetup(slugId: String): JoinMeetupResponse? {
    val document = """
            mutation JoinMeetup(${'$'}slugId: String!) {
                joinMeetup(slugId: ${'$'}slugId) {
                    token
                }
            }
        """.trimIndent()

    val responseType = object : TypeToken<JoinResponse>() {}.type
    val request = SimpleGraphQLRequest<JoinResponse>(
        document,
        mapOf("slugId" to slugId),
        responseType,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.joinMeetup
}

suspend fun startMeetup(slugId: String): StartMeetupResponse? {
    val document = """
            mutation StartMeetup(${'$'}slugId: String!) {
                startMeetup(slugId: ${'$'}slugId) {
                    token,
                    url
                }
            }
        """.trimIndent()

    val responseType = object : TypeToken<StartResponse>() {}.type
    val request = SimpleGraphQLRequest<StartResponse>(
        document,
        mapOf("slugId" to slugId),
        responseType,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.startMeetup
}

suspend fun endMeetup(slugId: String): EndMeetupResponse? {
    val document = """
            mutation EndMeetup(${'$'}slugId: String!) {
                endMeetup(slugId: ${'$'}slugId) {
                    liveState
                }
            }
        """.trimIndent()

    val responseType = object : TypeToken<EndResponse>() {}.type
    val request = SimpleGraphQLRequest<EndResponse>(
        document,
        mapOf("slugId" to slugId),
        responseType,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.endMeetup
}

data class EndResponse(
    val endMeetup: EndMeetupResponse,
)

data class StartResponse(
    val startMeetup: StartMeetupResponse,
)

data class JoinResponse(
    val joinMeetup: JoinMeetupResponse,
)

suspend fun getMeetup(slugId: String): Meetup? {
    val queryDocument = """
        query GetMeetup {
            getEntity(slugId: "$slugId") {
                title
                description
                slugId
                startTime
                duration
                liveState
                authorPublicProfileId
                images {
                    height
                    width
                    imageType
                    url
                }
                assets {
                    items {
                        id
                        locator
                        title
                        description
                        assetType
                    }
                }
           }
        }
    """.trimIndent()

    val responseType = object : TypeToken<GetMeetupResponse>() {}.type
    val request = SimpleGraphQLRequest<GetMeetupResponse>(
        queryDocument,
        emptyMap(),
        responseType,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.getEntity
}

data class GetMeetupResponse(
    val getEntity: Meetup,
)

suspend fun createMeetupSocialProof(parentId: String): SocialProof? {
    val newSocialProof = SocialProof.builder()
        .parentId(parentId)
        .version(0)
        .likesCount(0)
        .commentsCount(0)
        .sharesCount(0)
        .rsvpCount(0)
        .build()

    val request = (ModelMutation.create(newSocialProof) as AppSyncGraphQLRequest)
        .newBuilder()
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .build<SocialProof>()

    return GrowthDayAPI.mutate(request)
}

fun meetupSubscription(slugId: String): SimpleGraphQLRequest<Entity> {
    val document = """
        subscription UpdateMeetup(${'$'}filter: ModelSubscriptionEntityFilterInput) {
            onUpdateEntity(filter: ${'$'}filter) {
                liveState
            }
        }
    """.trimIndent()

    val filterInput = mapOf(
        "slugId" to mapOf("beginsWith" to slugId)
    )

    val variables = mapOf("filter" to filterInput)

    val responseType = object : TypeToken<Entity>() {}.type
    return SimpleGraphQLRequest(
        document,
        variables,
        responseType,
        GsonVariablesSerializer()
    )
}
