package com.growthday.services.api.requests

import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.aws.SelectionSet
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.datastore.generated.model.ChallengeProgress
import com.amplifyframework.datastore.generated.model.EntityType
import com.google.common.reflect.TypeToken
import com.growthday.models.AuthSessionModel
import com.growthday.models.Challenge
import com.growthday.services.api.CustomQueryOperation
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.ModelSortDirection

suspend fun createChallengeProgress(challengeProgress: ChallengeProgress): ChallengeProgress? {
    val request = (ModelMutation.create(challengeProgress) as AppSyncGraphQLRequest).newBuilder()
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .build<ChallengeProgress>()

    return GrowthDayAPI.mutate(request)
}

suspend fun updateChallengeProgress(challengeProgress: ChallengeProgress): ChallengeProgress? {
    val request = (ModelMutation.update(challengeProgress) as AppSyncGraphQLRequest).newBuilder()
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .build<ChallengeProgress>()

    return GrowthDayAPI.mutate(request)
}

suspend fun listChallenges(nextToken: String? = null, limit: Int = 20): List<Challenge>? {
    val operationName = "listEntityByEntityTypeAndPublishAt"
    val document = """
        query ListChallenges(${'$'}entityType: EntityType!, ${'$'}nextToken: String = null) {
            $operationName(entityType: ${'$'}entityType, sortDirection: DESC, limit: $limit, nextToken: ${'$'}nextToken) {
                nextToken
                items {
                  description
                  rootEntityId
                  entityType
                  publishAt
                  id
                  title
                  order
                  visibility
                  images {
                    url
                    imageType
                  }
                  startTime
                  validUntil
                  assets {
                    items {
                      id
                      assetType
                      locator
                    }
                  }
                  children {
                  entities {
                    items {
                      id
                      entityType
                      title
                      description
                      order
                      rootEntityId
                      visibility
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
                      socialProof {
                        parentId
                        joinCount
                      }
                      children {
                        entities {
                          items {
                            id
                            entityType
                            title
                            description
                            order
                            rootEntityId
                            visibility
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
                      }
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

suspend fun listChallengeProgressByOwnerAndEndTime(
    limit: Int = 1000,
    nextToken: String? = null,
    sortDirection: ModelSortDirection = ModelSortDirection.DESC,
): PaginatedResult<ChallengeProgress>? {
    val user = AuthSessionModel.getUser()
    val req = GrowthDayAPI.buildBaseCustomListRequest<ChallengeProgress>().newBuilder()
        .operation(CustomQueryOperation.LIST_CHALLENGE_PROGRESS_BY_OWNER_AND_END_TIME)
        .variable("owner", "String!", user.userId)
        .variable("limit", "Int", limit)
        .variable("nextToken", "String", nextToken)
        .variable("sortDirection", "ModelSortDirection", sortDirection.name)
        .selectionSet(
            SelectionSet(
                " ",
                hashSetOf(
                    SelectionSet("nextToken"),
                    SelectionSet(
                        "items",
                        hashSetOf(
                            SelectionSet("id"),
                            SelectionSet("entityId"),
                            SelectionSet("startTime"),
                            SelectionSet("endTime"),
                            SelectionSet("completeTime"),
                            SelectionSet("coinsEarned"),
                            SelectionSet("owner"),
                            SelectionSet("createdAt"),
                            SelectionSet("updatedAt"),
                            SelectionSet(
                                "children",
                                hashSetOf(
                                    SelectionSet("id"),
                                    SelectionSet("startTime"),
                                    SelectionSet("completeTime"),
                                    SelectionSet("entityId"),
                                    SelectionSet("coinsEarned"),
                                    SelectionSet(
                                        "children",
                                        hashSetOf(
                                            SelectionSet("id"),
                                            SelectionSet("completeTime"),
                                            SelectionSet("entityId")
                                        )
                                    )
                                )
                            )
                        )
                    )
                )
            )
        )
        .build<PaginatedResult<ChallengeProgress>>()
    return GrowthDayAPI.query(req)
}

suspend fun getChallenge(id: String): Challenge? {
    val queryDocument = """
        query GetChallenge {
            getEntity(id: "$id") {
                id
                entityType
                title
                description
                rootEntityId
                startTime
                order
                validUntil
                visibility
                images {
                    height
                    width
                    imageType
                    url
                }
                socialProof {
                    parentId
                    joinCount
                }
                children {
                  entities {
                    items {
                      id
                      entityType
                      title
                      description
                      order
                      rootEntityId
                      visibility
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
                      children {
                        entities {
                          items {
                            id
                            entityType
                            title
                            description
                            order
                            rootEntityId
                            visibility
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
                      }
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
