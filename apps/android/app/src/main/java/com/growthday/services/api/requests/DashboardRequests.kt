package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.CdnImage
import com.amplifyframework.datastore.generated.model.DashboardCardItemType
import com.amplifyframework.datastore.generated.model.DashboardProgress
import com.amplifyframework.datastore.generated.model.DashboardStreak
import com.amplifyframework.datastore.generated.model.Entity
import com.google.common.reflect.TypeToken
import com.growthday.models.LifescoreType
import com.growthday.services.api.GrowthDayAPI
import com.growthday.utils.formattedAsYYYYMMDD
import java.util.Date

object DashboardRequests {
    suspend fun getDailyFire(id: String): Entity? {
        val document = """
            query GetDailyFire(${'$'}id: ID!) {
                dailyFire: getEntity(id: ${'$'}id) {
                    description
                    rootEntityId
                    entityType
                    publishAt
                    requiredEntitlements
                    enforceEntitlementsAt
                    id
                    title
                    order
                    visibility
                    images {
                      url
                      imageType
                    }
                    assets {
                      items {
                        id
                        assetType
                        locator
                      }
                    }
                    startTime
                    validUntil
                    liveState
                    duration
                }
            }
        """.trimIndent()

        val variables = mutableMapOf<String, Any?>(
            "id" to id
        )

        val request = SimpleGraphQLRequest<DailyFireResponse>(
            document,
            variables,
            object : TypeToken<DailyFireResponse>() {}.type,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.query(request)?.dailyFire
    }

    suspend fun getFeaturedVideo(id: String): Entity? {
        val document = """
            query GetFeaturedVideo(${'$'}id: ID!) {
                featuredVideo: getEntity(id: ${'$'}id) {
                    description
                    rootEntityId
                    entityType
                    publishAt
                    id
                    title
                    order
                    visibility
                    requiredEntitlements
                    enforceEntitlementsAt
                    images {
                      url
                      imageType
                    }
                    assets {
                      items {
                        id
                        assetType
                        locator
                      }
                    }
                    startTime
                    validUntil
                    liveState
                    duration
                }
            }
            """.trimIndent()

        val variables = mutableMapOf<String, Any?>(
            "id" to id
        )

        val request = SimpleGraphQLRequest<FeaturedVideoResponse>(
            document,
            variables,
            object : TypeToken<FeaturedVideoResponse>() {}.type,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.query(request)?.featuredVideo
    }

    suspend fun getDashboardCard(date: Date): DashboardCard? {
        val document = """
            query GetDashboardCard(${'$'}date: AWSDate!) {
                card: getDashboardCard(date: ${'$'}date) {
                    date
                    createdAt
                    updatedAt
                    children {
                        items {
                            id
                            type
                            entityId
                            customPrompt
                            date
                            createdAt
                            updatedAt
                            order
                            assessmentType
                            image {
                                cdnId
                                height
                                url
                                width
                            }
                        }
                    }
                }
            }
        """.trimIndent()

        val variables = mutableMapOf<String, Any?>(
            "date" to Temporal.Date(date.formattedAsYYYYMMDD())
        )

        val request = SimpleGraphQLRequest<DashboardCardResponse>(
            document,
            variables,
            object : TypeToken<DashboardCardResponse>() {}.type,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.query(request)?.card
    }

    suspend fun createDashboardProgress(input: DashboardProgressInput): DashboardProgress? {
        val document = """
             mutation CreateDashboardProgress(${'$'}input: CreateDashboardProgressInput!) {
                createDashboardProgress(input: ${'$'}input) {
                  owner
                  date
                  createdAt
                  updatedAt
                  completeTime
                  children {
                    parentId
                    completeTime
                  }
                }
              }
        """.trimIndent()

        val request = SimpleGraphQLRequest<DashboardProgress>(
            document,
            mapOf("input" to input),
            object : TypeToken<DashboardProgress>() {}.type,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.mutate(request)
    }

    suspend fun updateDashboardProgress(input: DashboardProgressInput): DashboardProgress? {
        val document = """
             mutation UpdateDashboardProgress(${'$'}input: UpdateDashboardProgressInput!) {
                updateDashboardProgress(input: ${'$'}input) {
                  owner
                  date
                  createdAt
                  updatedAt
                  completeTime
                  children {
                    parentId
                    completeTime
                  }
                }
              }
        """.trimIndent()

        val request = SimpleGraphQLRequest<DashboardProgress>(
            document,
            mapOf("input" to input),
            object : TypeToken<DashboardProgress>() {}.type,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.mutate(request)
    }

    suspend fun getDashboardProgressBy(owner: String, date: Date): DashboardProgress? {
        val document = """
            query GetGrowthLoopProgressByOwnerAndDate(${'$'}owner: String!, ${'$'}date: AWSDate!) {
              progress: getDashboardProgress(owner: ${'$'}owner, date: ${'$'}date) {
                children {
                  completeTime
                  parentId
                }
                completeTime
                owner
                date
              }
            }
        """.trimIndent()

        val variables = mutableMapOf<String, Any?>(
            "owner" to owner,
            "date" to date.formattedAsYYYYMMDD()
        )

        val request = SimpleGraphQLRequest<DashboardProgress>(
            document,
            variables,
            object : TypeToken<DashboardProgress>() {}.type,
            GsonVariablesSerializer()
        )

        val res = GrowthDayAPI.query(request)
        return res
    }

    suspend fun listDashboardStreaks(owner: String): List<DashboardStreak> {
        val document = """
            query ListDashboardsStreaks(${'$'}owner: String!) {
              items: listDashboardStreakByOwnerAndLastActiveDate(owner: ${'$'}owner, sortDirection: DESC) {
                nextToken
                items {
                  count
                  id
                  lastActiveDate
                  owner
                  startDate
                }
              }
            }
        """.trimIndent()

        val variables = mutableMapOf<String, Any?>(
            "owner" to owner
        )

        val request = SimpleGraphQLRequest<ListDashboardStreaksResponse>(
            document,
            variables,
            object : TypeToken<ListDashboardStreaksResponse>() {}.type,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.query(request)?.items ?: emptyList()
    }

    suspend fun listDashboardStreaks(owner: String, lastActiveDate: String): List<DashboardStreak> {
        val document = """
            query ListDashboardsStreaks(owner: String!, ${'$'}lastActiveDate: String!) {
              items: listDashboardStreakByOwnerAndLastActiveDate(
                owner: ${'$'}owner,
                lastActiveDate: {ge: ${'$'}lastActiveDate},
                sortDirection: DESC
              ) {
                nextToken
                items {
                  count
                  id
                  lastActiveDate
                  owner
                  startDate
                }
              }
            }
        """.trimIndent()

        val variables = mutableMapOf<String, Any?>(
            "owner" to owner,
            "lastActiveDate" to lastActiveDate
        )

        val request = SimpleGraphQLRequest<ListDashboardStreaksResponse>(
            document,
            variables,
            object : TypeToken<ListDashboardStreaksResponse>() {}.type,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.query(request)?.items ?: emptyList()
    }
}

data class ListDashboardStreaksResponse(
    val items: List<DashboardStreak>
)

data class DashboardProgressInput(
    val date: String,
    val owner: String,
    val children: List<DashboardProgressItem>,
    val completeTime: Temporal.DateTime?
)

data class DashboardCardResponse(
    val card: DashboardCard
)

data class DashboardCard(
    val date: Temporal.Date,
    val createdAt: Temporal.DateTime,
    val updatedAt: Temporal.DateTime,
    val children: List<DashboardCardItem>
)

data class DashboardCardItem(
    val type: DashboardCardItemType,
    val entityId: String? = null,
    val customPrompt: String? = null,
    val date: Temporal.Date,
    val createdAt: Temporal.DateTime,
    val updatedAt: Temporal.DateTime,
    val order: Int,
    val assessmentType: LifescoreType? = null,
    val image: CdnImage? = null,
    val id: String
)

data class DashboardProgressItem(
    val completeTime: Temporal.DateTime?,
    val parentId: String,
)

data class DailyFireResponse(
    val dailyFire: Entity
)

data class FeaturedVideoResponse(
    val featuredVideo: Entity
)
