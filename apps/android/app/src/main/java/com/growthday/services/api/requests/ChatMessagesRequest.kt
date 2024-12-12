package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.ChatRoom
import com.amplifyframework.datastore.generated.model.MessagePinnedState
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
    limit: Int? = 25,
    nextToken: String? = null,
): ListMessageResponse? {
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
                  pinnedState
                  owner
                  roomId
                  updatedAt
                  mediaPosition
                  owner
                  author {
                    displayName
                    publicProfileId
                    profileImage {
                        cdnId
                        url
                    }
                    badges {
                        chpc
                        growthday
                        ultra
                    }
                  }
                }
            }
        }
    """.trimIndent()

    val variables = mutableMapOf<String, Any?>(
        "roomId" to roomId,
        "sortDirection" to sortDirection,
        "limit" to limit
    )

    if (!nextToken.isNullOrEmpty()) {
        variables["nextToken"] = nextToken
    }

    val request = SimpleGraphQLRequest<ListChatMessageResponse>(
        document,
        variables,
        object : TypeToken<ListChatMessageResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.listMessageByRoomIdAndCreatedAt
}

data class ListChatMessageResponse(
    val listMessageByRoomIdAndCreatedAt: ListMessageResponse,
)

suspend fun listChatMessageByRoomIdAndPinnedState(
    roomId: String,
    limit: Int? = 25,
    nextToken: String? = null,
): ListMessageResponse? {
    val operationName = "listMessageByRoomIdAndPinnedState"
    val document = """
        query ListMessageByRoomIdAndPinnedState(${'$'}roomId: ID!, ${'$'}sortDirection: ModelSortDirection, ${'$'}limit: Int, ${'$'}nextToken: String, ${'$'}pinnedState: ModelStringKeyConditionInput) {
            $operationName(roomId: ${'$'}roomId, sortDirection: ${'$'}sortDirection, limit: ${'$'}limit, nextToken: ${'$'}nextToken, pinnedState: ${'$'}pinnedState) {
                nextToken
                items {
                  type
                  content
                  createdAt
                  id
                  pinnedState
                  owner
                  roomId
                  updatedAt
                  mediaPosition
                  owner
                  author {
                    displayName
                    publicProfileId
                    profileImage {
                      cdnId
                      url
                    }
                    badges {
                        chpc
                        growthday
                        ultra
                    }
                  }
                }
            }
        }
    """.trimIndent()

    val variables = mutableMapOf(
        "roomId" to roomId,
        "pinnedState" to mapOf("eq" to "PINNED"),
        "sortDirection" to "DESC",
        "limit" to limit
    )

    if (!nextToken.isNullOrEmpty()) {
        variables["nextToken"] = nextToken
    }

    val request = SimpleGraphQLRequest<ListChatMessagePinnedResponse>(
        document,
        variables,
        object : TypeToken<ListChatMessagePinnedResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.listMessageByRoomIdAndPinnedState
}

data class ListChatMessagePinnedResponse(
    val listMessageByRoomIdAndPinnedState: ListMessageResponse,
)

data class ListMessageResponse(
    val items: List<ChatMessage>,
    val nextToken: String?
)

fun onChatMessageCreateSubscription(roomId: String): SimpleGraphQLRequest<ChatMessage> {
    val operationName = "onCreateMessage"
    val document = """
        subscription OnCreateMessageSubscription(${'$'}roomId: ID!) {
            $operationName(filter: {roomId: {eq: ${'$'}roomId}}) {
                type
                content
                createdAt
                id
                pinnedState
                owner
                roomId
                updatedAt
                mediaPosition
                owner
                author {
                    displayName
                    publicProfileId
                    profileImage {
                        cdnId
                        url
                    }
                    badges {
                        chpc
                        growthday
                        ultra
                    }
                }
            }
        }
    """.trimIndent()

    return SimpleGraphQLRequest<ChatMessage>(
        document,
        mapOf("roomId" to roomId),
        object : TypeToken<ChatMessage>() {}.type,
        GsonVariablesSerializer()
    )
}

fun onChatRoomUpdateSubscription(roomId: String): SimpleGraphQLRequest<ChatRoom> {
    val operationName = "onUpdateChatRoom"
    val document = """
        subscription OnUpdateChatRoom(${'$'}id: ID!) {
            $operationName(filter: {id: {eq: ${'$'}id}}) {
                bannedUsers
                createdAt
                entityId
                id
                moderators
                updatedAt
            }
        }
    """.trimIndent()

    return SimpleGraphQLRequest<ChatRoom>(
        document,
        mapOf("id" to roomId),
        object : TypeToken<ChatRoom>() {}.type,
        GsonVariablesSerializer()
    )
}

fun onChatMessageUpdateSubscription(roomId: String): SimpleGraphQLRequest<ChatMessage> {
    val operationName = "onUpdateMessage"
    val document = """
        subscription OnUpdateMessageSubscription(${'$'}roomId: ID!) {
            $operationName(filter: {roomId: {eq: ${'$'}roomId}}) {
                type
                content
                createdAt
                id
                pinnedState
                owner
                roomId
                updatedAt
                mediaPosition
                owner
                author {
                    displayName
                    publicProfileId
                    profileImage {
                        cdnId
                        url
                    }
                    badges {
                        chpc
                        growthday
                        ultra
                    }
                }
            }
        }
    """.trimIndent()

    return SimpleGraphQLRequest<ChatMessage>(
        document,
        mapOf("roomId" to roomId),
        object : TypeToken<ChatMessage>() {}.type,
        GsonVariablesSerializer()
    )
}

fun onChatMessageDeleteSubscription(roomId: String): SimpleGraphQLRequest<ChatMessage> {
    val operationName = "onDeleteMessage"
    val document = """
        subscription OnDeleteMessageSubscription(${'$'}roomId: ID!) {
            $operationName(filter: {roomId: {eq: ${'$'}roomId}}) {
                id
            }
        }
    """.trimIndent()

    return SimpleGraphQLRequest<ChatMessage>(
        document,
        mapOf("roomId" to roomId),
        object : TypeToken<ChatMessage>() {}.type,
        GsonVariablesSerializer()
    )
}

suspend fun updateChatMessage(
    id: String,
    content: String,
    pinnedState: MessagePinnedState?,
): ChatMessage? {
    val operationName = "updateMessage"
    val document = """
        mutation UpdateMessage(${'$'}input: UpdateMessageInput!) {
            $operationName(input: ${'$'}input) {
                type
                content
                createdAt
                id
                owner
                roomId
                updatedAt
                mediaPosition
                owner
                author {
                    displayName
                    publicProfileId
                    owner
                    profileImage {
                        cdnId
                        url
                    }
                    badges {
                        chpc
                        growthday
                        ultra
                    }
                }
            }
        }
    """.trimIndent()

    val input = mutableMapOf(
        "id" to id,
        "content" to content,
    )

    pinnedState?.let {
        input["pinnedState"] = it.name
    }

    val request = SimpleGraphQLRequest<UpdateMessageResponse>(
        document,
        mapOf("input" to input),
        object : TypeToken<UpdateMessageResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.updateMessage
}

data class UpdateMessageResponse(
    val updateMessage: ChatMessage,
)

suspend fun deleteChatMessage(
    id: String,
): DeleteChatMessageResponse? {
    val operationName = "deleteMessage"
    val document = """
        mutation DeleteMessage(${'$'}input: DeleteMessageInput!) {
            $operationName(input: ${'$'}input) {
                id
            }
        }
    """.trimIndent()

    val input = mapOf(
        "id" to id
    )

    val request = SimpleGraphQLRequest<DeleteMessageResponse>(
        document,
        mapOf("input" to input),
        object : TypeToken<DeleteMessageResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.deleteMessage
}

data class DeleteMessageResponse(
    val deleteMessage: DeleteChatMessageResponse,
)

data class DeleteChatMessageResponse(
    val id: String,
)

suspend fun createChatMessage(
    content: String,
    roomId: String,
    type: String = "TEXT",
    mediaPosition: Int = 0,
): ChatMessage? {
    val operationName = "addMessage"
    val document = """
        mutation AddMessage(${'$'}content: String!, ${'$'}roomId: ID!, ${'$'}type: String!, ${'$'}mediaPosition: Int!) {
            $operationName(content: ${'$'}content, roomId: ${'$'}roomId, type: ${'$'}type, mediaPosition: ${'$'}mediaPosition) {
                type
                content
                createdAt
                id
                pinnedState
                owner
                roomId
                updatedAt
                mediaPosition
                author {
                    displayName
                    publicProfileId
                    profileImage {
                        cdnId
                        url
                    }
                    badges {
                        chpc
                        growthday
                        ultra
                    }
                }
            }
        }
    """.trimIndent()

    val variables = mapOf(
        "content" to content,
        "roomId" to roomId,
        "mediaPosition" to mediaPosition,
        "type" to type
    )

    val request = SimpleGraphQLRequest<AddMessageResponse>(
        document,
        variables,
        object : TypeToken<AddMessageResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.addMessage
}

data class AddMessageResponse(
    val addMessage: ChatMessage,
)

suspend fun updateChatRoomBannedUsers(
    id: String,
    bannedUsers: List<String>?
): ChatRoom? {
    val operationName = "updateChatRoom"
    val document = """
        mutation UpdateChatRoom(${'$'}input: UpdateChatRoomInput!) {
            $operationName(input: ${'$'}input) {
                bannedUsers
                createdAt
                entityId
                id
                moderators
                updatedAt
            }
        }
    """.trimIndent()

    val input = mapOf(
        "id" to id,
        "bannedUsers" to bannedUsers
    )

    val request = SimpleGraphQLRequest<UpdateChatRoomResponse>(
        document,
        mapOf("input" to input),
        object : TypeToken<UpdateChatRoomResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.updateChatRoom
}

data class UpdateChatRoomResponse(
    val updateChatRoom: ChatRoom,
)
