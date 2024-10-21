package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.ChatRoom
import com.google.common.reflect.TypeToken
import com.growthday.models.ChatMessage
import com.growthday.services.api.GrowthDayAPI

suspend fun listChatRoomsByEntity(entityId: String): List<ChatRoom>? {
    val operationName = "listChatRoomsByEntity"
    val document = """
        query ListChatRoomsByEntity(${'$'}entityId: ID!) {
            $operationName(entityId: ${'$'}entityId, sortDirection: DESC) {
                items {
                  bannedUsers
                  createdAt
                  entityId
                  id
                  moderators
                  updatedAt
                }
            }
        }
    """.trimIndent()

    val request = SimpleGraphQLRequest<List<ChatRoom>>(
        document,
        mapOf("entityId" to entityId),
        object : TypeToken<List<ChatRoom>>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)
}

suspend fun listChatMessageByRoomIdAndCreatedAt(
    roomId: String,
    sortDirection: String? = "DESC",
    limit: Int? = 10,
    nextToken: String? = null,
): ListMessageByRoomIdAndCreatedAt? {
    val operationName = "listMessageByRoomIdAndCreatedAt"
    val document = """
        query ListMessageByRoomIdAndCreatedAt(${'$'}roomId: ID!, ${'$'}sortDirection: ModelSortDirection, ${'$'}limit: Int, ${'$'}nextToken: String) {
            $operationName(roomId: ${'$'}roomId, sortDirection: ${'$'}sortDirection, limit: ${'$'}limit, nextToken: ${'$'}nextToken) {
                nextToken
                items {
                  type
                  content
                  createdAt
                  id
                  isPinned
                  owner
                  roomId
                  updatedAt
                  mediaPosition
                  owner
                  author {
                    displayName
                    publicProfileId
                    profileImage {
                      height
                      s3Key
                      width
                    }
                  }
                }
            }
        }
    """.trimIndent()

    val variables = mutableMapOf<String, Any?>(
        "roomId" to roomId,
        "sortDirection" to sortDirection,
        "limit" to limit,
        "nextToken" to nextToken,
    )

    val request = SimpleGraphQLRequest<ListChatMessageResponse>(
        document,
        variables,
        object : TypeToken<ListChatMessageResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.listMessageByRoomIdAndCreatedAt
}

data class ListChatMessageResponse(
    val listMessageByRoomIdAndCreatedAt: ListMessageByRoomIdAndCreatedAt
)

data class ListMessageByRoomIdAndCreatedAt(
    val items: List<ChatMessage>,
    val nextToken: String?
)

fun onChatMessageCreateSubscription(roomId: String): SimpleGraphQLRequest<ChatMessage> {
    val document = """
        subscription OnCreateMessageSubscription($roomId: ID!) {
            onCreateMessage(filter: {roomId: {eq: $roomId}}) {
                type
                content
                createdAt
                id
                isPinned
                owner
                roomId
                updatedAt
                mediaPosition
                owner
                author {
                    displayName
                    publicProfileId
                    profileImage {
                        height
                        s3Key
                        width
                    }
                }
            }
        }
    """.trimIndent()

    return SimpleGraphQLRequest(
        document,
        mapOf("roomId" to roomId),
        object : TypeToken<ChatMessage>() {}.type,
        GsonVariablesSerializer()
    )
}

fun onChatRoomUpdateSubscription(roomId: String): SimpleGraphQLRequest<ChatRoom> {
    val document = """
        subscription OnUpdateChatRoom($roomId: ID!) {
            onUpdateChatRoom(filter: {roomId: {eq: $roomId}}) {
                bannedUsers
                createdAt
                entityId
                id
                moderators
                updatedAt
            }
        }
    """.trimIndent()

    return SimpleGraphQLRequest(
        document,
        mapOf("id" to roomId),
        object : TypeToken<ChatRoom>() {}.type,
        GsonVariablesSerializer()
    )
}
