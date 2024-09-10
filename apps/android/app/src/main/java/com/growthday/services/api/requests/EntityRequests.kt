package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.google.common.reflect.TypeToken
import com.growthday.models.Challenge
import com.growthday.services.api.GrowthDayAPI

suspend fun getChallenge(slugId: String): Challenge? {
    val queryDocument = """
        query GetChallenge {
            getEntity(slugId: "$slugId") {
                slugId
                entityType
                title
                description
                rootSlugId
                startTime
                validUntil
                visibility
                images {
                    height
                    width
                    imageType
                    url
                }
                children {
                        entities {
                            items {
                                slugId
                                title
                                description
                            }
                        }
                    }
            }
        }
    """.trimIndent()

    val responseType = object : TypeToken<GetChallengeResponse>() {}.type
    val request = SimpleGraphQLRequest<GetChallengeResponse>(
        queryDocument,
        emptyMap(),
        responseType,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.getEntity
}

data class GetChallengeResponse(
    val getEntity: Challenge,
)
