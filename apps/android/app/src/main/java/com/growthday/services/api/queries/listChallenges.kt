package com.growthday.services.api.queries

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.EntityType
import com.google.common.reflect.TypeToken
import com.growthday.models.Challenge
import com.growthday.services.api.GrowthDayAPI

suspend fun listChallenges(nextToken: String? = null, limit: Int = 20): List<Challenge>? {
    val operationName = "listEntityByEntityTypeAndPublishAt"
    val document = """
        query ListChallenges(${'$'}entityType: EntityType!, ${'$'}nextToken: String = null) {
            $operationName(entityType: ${'$'}entityType, sortDirection: DESC, limit: $limit, nextToken: ${'$'}nextToken) {
                nextToken
                items {
                    title
                    description
                    slugId
                    startTime
                    validUntil
                    rootSlugId
                    images {
                        url
                        imageType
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
        }
    """.trimIndent()

    val variables = mutableMapOf<String, Any?>(
        "entityType" to EntityType.CHALLENGE.name,
        "nextToken" to nextToken
    )

    val request = SimpleGraphQLRequest<List<Challenge>>(
        document,
        variables,
        object : TypeToken<List<Challenge>>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)
}
