package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.ReferralEarningsSummary
import com.amplifyframework.datastore.generated.model.ReferralProfile
import com.amplifyframework.kotlin.core.Amplify
import com.google.common.reflect.TypeToken
import com.growthday.models.SyncLeaderboard
import com.growthday.services.api.GrowthDayAPI
import com.growthday.utils.formattedAsYYYYMM
import java.util.Date

object LeaderboardRequests {
    suspend fun getOwnerLeaderboardsFor(
        date: Date,
    ): SyncLeaderboard? {
        val owner = Amplify.Auth.getCurrentUser().userId
        val month = date.formattedAsYYYYMM()
        val document = """
            query getOwnerLeaderboard(${'$'}month: String!, ${'$'}owner: String!) {
              data: getLeaderboard(month: ${'$'}month, owner: ${'$'}owner) {
                  owner
                  userProfileId
                  updatedAt
                  totalStreaksCount
                  totalLeadsCount
                  totalReferralsCount
                  totalCoinsCount
                  ranking
                  month
                  highestStreakCountAndTotalCoinsCount
                  highestStreakCount
                  profile {
                    owner
                    displayName
                    publicProfileId
                  }
              }
            }
        """.trimIndent()

        val variables = mutableMapOf<String, Any?>(
            "month" to month,
            "owner" to owner
        )

        val request = SimpleGraphQLRequest<SyncLeaderboardResponse>(
            document,
            variables,
            object : TypeToken<SyncLeaderboardResponse>() {}.type,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.query(request)?.data
    }

    suspend fun listLeaderboardStreaksFor(
        date: Date,
        nextToken: String? = null
    ): ListSyncLeaderboardResponse {
        val month = date.formattedAsYYYYMM()
        val document = """
            query ListLeaderboardStreaks(${'$'}month: String!, ${'$'}nextToken: String = null) {
              data: listLeaderboardByMonthAndHighestStreakCountAndTotalCoinsCount(month: ${'$'}month, sortDirection: DESC, nextToken: ${'$'}nextToken, filter: {highestStreakCount: {gt: 0}}) {
                nextToken
                items {
                  owner
                  userProfileId
                  totalStreaksCount
                  totalReferralsCount
                  totalLeadsCount
                  totalCoinsCount
                  ranking
                  profile {
                    owner
                    displayName
                    publicProfileId
                  }
                  month
                  highestStreakCountAndTotalCoinsCount
                  highestStreakCount
                }
              }
            }
        """.trimIndent()

        val variables = mutableMapOf<String, Any?>(
            "month" to month,
            "nextToken" to nextToken
        )

        val request = SimpleGraphQLRequest<ListSyncLeaderboardResponse>(
            document,
            variables,
            object : TypeToken<ListSyncLeaderboardResponse>() {}.type,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.query(request) ?: ListSyncLeaderboardResponse()
    }

    suspend fun listLeaderboardCoinsFor(
        date: Date,
        nextToken: String? = null
    ): ListSyncLeaderboardResponse {
        val month = date.formattedAsYYYYMM()
        val document = """
            query ListLeaderboardCoins(${'$'}month: String!, ${'$'}nextToken: String = null) {
              data: listLeaderboardByMonthAndTotalCoinsCount(month: ${'$'}month, sortDirection: DESC, nextToken: ${'$'}nextToken, totalCoinsCount: {gt: 0}) {
                nextToken
                items {
                  owner
                  createdAt
                  highestStreakCount
                  highestStreakCountAndTotalCoinsCount
                  month
                  profile {
                    owner
                    displayName
                    publicProfileId
                  }
                  ranking
                  totalLeadsCount
                  totalCoinsCount
                  totalReferralsCount
                  totalStreaksCount
                  updatedAt
                  userProfileId
                }
              }
            }
        """.trimIndent()

        val variables = mutableMapOf<String, Any?>(
            "month" to month,
            "nextToken" to nextToken
        )

        val request = SimpleGraphQLRequest<ListSyncLeaderboardResponse>(
            document,
            variables,
            object : TypeToken<ListSyncLeaderboardResponse>() {}.type,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.query(request) ?: ListSyncLeaderboardResponse()
    }

    suspend fun listLeaderboardReferralsFor(
        date: Date,
        nextToken: String? = null
    ): ListSyncLeaderboardResponse {
        val month = date.formattedAsYYYYMM()
        val document = """
            query ListLeaderboardReferrals(${'$'}month: String!, ${'$'}nextToken: String = null) {
              data: listLeaderboardByMonthAndTotalReferralsCount(month: ${'$'}month, sortDirection: DESC, nextToken: ${'$'}nextToken, totalReferralsCount: {gt: 0}) {
                nextToken
                items {
                  owner
                  userProfileId
                  totalStreaksCount
                  totalReferralsCount
                  totalLeadsCount
                  totalCoinsCount
                  ranking
                  profile {
                    owner
                    displayName
                    publicProfileId
                  }
                  month
                  highestStreakCountAndTotalCoinsCount
                  highestStreakCount
                }
              }
            }
        """.trimIndent()

        val variables = mutableMapOf<String, Any?>(
            "month" to month,
            "nextToken" to nextToken
        )

        val request = SimpleGraphQLRequest<ListSyncLeaderboardResponse>(
            document,
            variables,
            object : TypeToken<ListSyncLeaderboardResponse>() {}.type,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.query(request) ?: ListSyncLeaderboardResponse()
    }

    suspend fun getReferralInfo(): ReferralInfoResponse {
        val document = """
            query GetReferralInfo {
              referralProfile: getReferralProfile {
                paypalEmail
                referralCode
              }
              referralEarningsSummary: getReferralEarningsSummary {
                currentMonthEarnings
                totalCustomerCount
                nextPayDay
                totalEarningsPaid
                totalLeadsCount
                totalVisitorCount
                transactions {
                  customerCount
                  earnings
                  leadsCount
                  transactionMonth
                  visitorCount
                }
              }
            }
        """.trimIndent()

        val request = SimpleGraphQLRequest<ReferralInfoResponse>(
            document,
            object : TypeToken<ReferralInfoResponse>() {}.type,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.query(request) ?: ReferralInfoResponse()
    }
}

data class SyncLeaderboardResponse(
    val data: SyncLeaderboard? = null
)

data class ListSyncLeaderboardResponse(
    val data: ListSyncLeaderboardData = ListSyncLeaderboardData()
)

data class ListSyncLeaderboardData(
    val items: List<SyncLeaderboard> = emptyList(),
    val nextToken: String? = null
)

data class ReferralInfoResponse(
    val referralProfile: ReferralProfile? = null,
    val referralEarningsSummary: ReferralEarningsSummary? = null
)
