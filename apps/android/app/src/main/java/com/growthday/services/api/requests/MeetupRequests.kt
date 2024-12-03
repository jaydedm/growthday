package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.core.model.Model
import com.amplifyframework.datastore.generated.model.EventRsvp
import com.amplifyframework.datastore.generated.model.JoinMeetupResponse
import com.amplifyframework.datastore.generated.model.Meetup
import com.amplifyframework.datastore.generated.model.MeetupLiveState
import com.amplifyframework.datastore.generated.model.StartMeetupResponse
import com.google.gson.reflect.TypeToken
import com.growthday.services.api.GrowthDayAPI

suspend fun searchMeetups(): List<Meetup> {
    val document = """
        query SearchMeetups {
            searchMeetups {
                agenda
                createdAt
                duration
                liveState
                owner
                roomUrl
                author {
                    publicProfileId
                    owner
                    displayName
                    profileImage {
                        cdnId
                        url
                    }
                }
                slugId
                rsvpCount
                rsvps {
                    items {
                        userProfileId
                    }
                }
                startTime
                title
                thumbnail {
                    url
                }
                version
                visibility
            }
        }
    """.trimIndent()

    val request = SimpleGraphQLRequest<List<Meetup>>(
        document,
        emptyMap(),
        object : com.google.common.reflect.TypeToken<List<Meetup>>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request) ?: emptyList()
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

suspend fun endMeetup(slugId: String): MeetupLiveStateResponse? {
    val document = """
            mutation UpdateMeetup(${'$'}input: UpdateMeetupInput!) {
                updateMeetup(input: ${'$'}input) {
                    liveState
                }
            }
        """.trimIndent()

    val input = mapOf(
        "slugId" to slugId,
        "liveState" to "ENDED"
    )
    val request = SimpleGraphQLRequest<MeetupLiveStateResponse>(
        document,
        mapOf("input" to input),
        object : TypeToken<MeetupLiveStateResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)
}

data class MeetupLiveStateResponse(
    val slugId: String?,
    val liveState: MeetupLiveState?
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
            getMeetup(slugId: "$slugId") {
                agenda
                duration
                liveState
                owner
                roomUrl
                slugId
                startTime
                title
                author {
                    publicProfileId
                    owner
                    displayName
                    profileImage {
                        cdnId
                        url
                    }
                }
                thumbnail {
                    url
                }
                rsvpCount
                rsvps {
                    items {
                        userProfileId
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

    return GrowthDayAPI.query(request)?.getMeetup
}

data class GetMeetupResponse(
    val getMeetup: Meetup,
)

fun meetupSubscription(slugId: String): SimpleGraphQLRequest<MeetupSubscriptionResponse> {
    val operationName = "onUpdateMeetup"
    val document = """
        subscription UpdateMeetup(${'$'}slugId: ID!) {
            $operationName(filter: {slugId: {eq: ${'$'}slugId}}) {
                liveState
                rsvpCount
                rsvps {
                    items {
                        userProfileId
                    }
                }
            }
        }
    """.trimIndent()

    return SimpleGraphQLRequest(
        document,
        mapOf("slugId" to slugId),
        object : TypeToken<MeetupSubscriptionResponse>() {}.type,
        GsonVariablesSerializer()
    )
}

data class MeetupSubscriptionResponse(
    val liveState: MeetupLiveState?,
    val rsvpCount: Int?,
    val rsvps: RsvpItemsWrapper?
): Model

data class RsvpItemsWrapper(
    val items: List<EventRsvp>?
)
