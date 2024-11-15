package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.CommunityItem
import com.amplifyframework.datastore.generated.model.GetCommunityFeedFeedType
import com.google.common.reflect.TypeToken
import com.growthday.services.api.GrowthDayAPI
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter

suspend fun listCommunityFeedType(
    feedType: GetCommunityFeedFeedType = GetCommunityFeedFeedType.LATEST,
    limit: Int? = 25,
    nextToken: String? = null,
): ListCommunityFeedType? {
    val operationName = "getCommunityFeed"
    val document = """
        query GetCommunityFeed(${'$'}since: AWSDateTime, ${'$'}feedType: GetCommunityFeedFeedType, ${'$'}limit: Int, ${'$'}nextToken: String) {
            $operationName(
                since: ${'$'}since,
                feedType: ${'$'}feedType,
                limit: ${'$'}limit,
                nextToken: ${'$'}nextToken
            ) {
                interactionId
                nextToken
                items {
                    authorId
                    displayName
                    profileImage {
                        url
                        cdnId
                        width
                        height
                    }
                    entityInfo {
                        entityId
                        entityType
                        images {
                            height
                            width
                            imageType
                            url
                        }
                        rootEntityId
                        description
                        liveState
                        startTime
                        duration
                        title
                    }
                    commentId
                    content
                    isEdited
                    parentId
                    parentType
                    pinnedState
                    createdAt
                    likesCount
                    commentsCount
                    images {
                        url
                        cdnId
                        width
                        height
                    }
                }
            }
        }
    """.trimIndent()

    val since = ZonedDateTime.now().format(DateTimeFormatter.ISO_INSTANT)

    val variables = mutableMapOf<String, Any?>(
        "feedType" to feedType.name,
        "limit" to limit,
        "since" to since
    )

    if (!nextToken.isNullOrEmpty()) {
        variables["nextToken"] = nextToken
    }

    val request = SimpleGraphQLRequest<CommunityResponse>(
        document,
        variables,
        object : TypeToken<CommunityResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.getCommunityFeed
}

data class CommunityResponse(
    val getCommunityFeed: ListCommunityFeedType,
)

data class ListCommunityFeedType(
    val items: List<CommunityItem>,
    val nextToken: String?,
    val interactionId: String,
)
