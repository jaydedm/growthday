package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.AssetType
import com.amplifyframework.datastore.generated.model.PlaybackMedia
import com.growthday.services.api.GrowthDayAPI

suspend fun getPlaybackMedia(locator: String, assetType: AssetType): PlaybackMedia? {
    val document = """
        query GetPlaybackMedia(
            ${'$'}locator: String!,
            ${'$'}assetType: String!
        ) {
          getPlaybackMedia(
            assetType: ${'$'}assetType,
            locator: ${'$'}locator
          ) {
            src
            poster
            tracks {
              src
              content
              trackType
              kind
              isDefault
              lang
              label
            }
          }
        }
    """.trimIndent()

    val variables = mapOf(
        "locator" to locator,
        "assetType" to assetType.name
    )

    val request = SimpleGraphQLRequest<PlaybackMediaResponse>(
        document,
        variables,
        PlaybackMediaResponse::class.java,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.getPlaybackMedia
}

data class PlaybackMediaResponse(
    val getPlaybackMedia: PlaybackMedia
)
