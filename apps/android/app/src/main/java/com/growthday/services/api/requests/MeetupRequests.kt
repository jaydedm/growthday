package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.JoinMeetupResponse
import com.amplifyframework.datastore.generated.model.Meetup
import com.amplifyframework.datastore.generated.model.StartMeetupResponse
import com.google.gson.reflect.TypeToken
import com.growthday.services.api.GrowthDayAPI

suspend fun searchMeetups(): List<Meetup> {
    val document = """
        query SearchMeetups {
            searchMeetups {
                agenda
                author {
                    publicProfileId
                    owner
                    displayName
                    profileImage {
                        cdnId
                        url
                    }
                }
                liveState
                duration
                owner
                roomUrl
                id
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

suspend fun joinMeetup(id: String): JoinMeetupResponse? {
    val document = """
            mutation JoinMeetup(${'$'}id: String!) {
                joinMeetup(id: ${'$'}id) {
                    token
                }
            }
        """.trimIndent()

    val responseType = object : TypeToken<JoinResponse>() {}.type
    val request = SimpleGraphQLRequest<JoinResponse>(
        document,
        mapOf("id" to id),
        responseType,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.joinMeetup
}

suspend fun startMeetup(id: String): StartMeetupResponse? {
    val document = """
            mutation StartMeetup(${'$'}id: String!) {
                startMeetup(slugId: ${'$'}id) {
                    token,
                    url
                }
            }
        """.trimIndent()

    val responseType = object : TypeToken<StartResponse>() {}.type
    val request = SimpleGraphQLRequest<StartResponse>(
        document,
        mapOf("id" to id),
        responseType,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.startMeetup
}

suspend fun endMeetup(id: String): Meetup? {
    val document = """
            mutation UpdateMeetup(${'$'}input: UpdateMeetupInput!) {
                updateMeetup(input: ${'$'}input) {
                    liveState
                }
            }
        """.trimIndent()

    val input = mapOf(
        "id" to id,
        "liveState" to "ENDED"
    )
    val request = SimpleGraphQLRequest<MeetupLiveStateResponse>(
        document,
        mapOf("input" to input),
        object : TypeToken<MeetupLiveStateResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.updateMeetup
}

data class MeetupLiveStateResponse(
    val updateMeetup: Meetup,
)

data class StartResponse(
    val startMeetup: StartMeetupResponse,
)

data class JoinResponse(
    val joinMeetup: JoinMeetupResponse,
)

suspend fun getMeetup(id: String): Meetup? {
    val queryDocument = """
        query GetMeetup {
            getMeetup(id: "$id") {
                agenda
                duration
                liveState
                owner
                roomUrl
                id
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

fun meetupSubscription(id: String): SimpleGraphQLRequest<Meetup> {
    val operationName = "onUpdateMeetup"
    val document = """
        subscription UpdateMeetup(${'$'}id: ID!) {
            $operationName(filter: {id: {eq: ${'$'}id}}) {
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

    return SimpleGraphQLRequest<Meetup>(
        document,
        mapOf("id" to id),
        object : TypeToken<Meetup>() {}.type,
        GsonVariablesSerializer()
    )
}
