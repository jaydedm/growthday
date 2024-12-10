package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.core.model.Model
import com.amplifyframework.datastore.generated.model.EntityLiveState
import com.amplifyframework.datastore.generated.model.EntityType
import com.google.gson.reflect.TypeToken
import com.growthday.models.Event
import com.growthday.services.api.GrowthDayAPI

suspend fun getEvent(id: String): Event? {
    val queryDocument = """
        query GetEvent {
            getEntity(id: "$id") {
                entityType
                description
                order
                rootEntityId
                requiredEntitlements
                id
                title
                visibility
                assets {
                  items {
                    id
                    assetType
                    locator
                  }
                }
                images {
                  url
                  imageType
                }
                startTime
                validUntil
                liveState
                duration
                redirectId
           }
        }
    """.trimIndent()

    val responseType = object : TypeToken<GetEventResponse>() {}.type
    val request = SimpleGraphQLRequest<GetEventResponse>(
        queryDocument,
        emptyMap(),
        responseType,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.getEntity
}

data class GetEventResponse(
    val getEntity: Event,
)

fun eventSubscription(id: String): SimpleGraphQLRequest<UpdateEntityResponse> {
    val operationName = "onUpdateEntity"
    val document = """
        subscription OnUpdateEntitySubscription(${'$'}id: ID!) {
            $operationName(filter: {id: {eq: ${'$'}id}}) {
                id
                liveState
            }
        }
    """.trimIndent()

    return SimpleGraphQLRequest<UpdateEntityResponse>(
        document,
        mapOf("id" to id),
        object : TypeToken<UpdateEntityResponse>() {}.type,
        GsonVariablesSerializer()
    )
}

data class UpdateEntityResponse(
    val eventEntityLiveStateResponse: EventEntityLiveStateResponse
) : Model

data class EventEntityLiveStateResponse(
    val id: String,
    val liveState: EntityLiveState,
)

suspend fun listEvents(nextToken: String? = null, limit: Int = 20): List<Event>? {
    val operationName = "listEntityByEntityTypeAndPublishAt"
    val document = """
        query ListEvents(${'$'}entityType: EntityType!, ${'$'}nextToken: String = null) {
            $operationName(entityType: ${'$'}entityType, sortDirection: DESC, limit: $limit, nextToken: ${'$'}nextToken) {
                nextToken
                items {
                  description
                  rootEntityId
                  entityType
                  publishAt
                  id
                  title
                  requiredEntitlements
                  order
                  liveState
                  visibility
                  duration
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
        "entityType" to EntityType.EVENT.name,
        "nextToken" to nextToken
    )

    val request = SimpleGraphQLRequest<List<Event>>(
        document,
        variables,
        object : com.google.common.reflect.TypeToken<List<Event>>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)
}
