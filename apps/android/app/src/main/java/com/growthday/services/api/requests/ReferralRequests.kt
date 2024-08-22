package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.ReferralEarningsSummary
import com.amplifyframework.datastore.generated.model.ReferralProfile
import com.google.gson.reflect.TypeToken
import com.growthday.services.api.GrowthDayAPI

object ReferralRequests {

    // Request for Fetching Profile
    suspend fun getProfile(): ReferralProfile? {
        val document = """
            query {
                getReferralProfile {
                    paypalEmail
                    referralCode
                }
            }
        """.trimIndent()

        val responseType = object : TypeToken<ReferralProfileResponse>() {}.type
        val request = SimpleGraphQLRequest<ReferralProfileResponse>(
            document,
            emptyMap(),  // No variables needed for this query
            responseType,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.query(request)?.getReferralProfile
    }

    // Request for Joining the Program
    suspend fun joinProgram(paypalEmail: String): ReferralProfile? {
        val document = """
            mutation JoinReferralProgram(${'$'}paypalEmail: String!) {
                joinReferralProgram(paypalEmail: ${'$'}paypalEmail) {
                    referralCode
                    paypalEmail
                }
            }
        """.trimIndent()

        val variables = mapOf("paypalEmail" to paypalEmail)
        val responseType = object : TypeToken<ReferralProfileResponse>() {}.type
        val request = SimpleGraphQLRequest<ReferralProfileResponse>(
            document,
            variables,
            responseType,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.mutate(request)?.getReferralProfile
    }

    // Request for Updating the Profile
    suspend fun updateProfile(paypalEmail: String?, referralCode: String?): ReferralProfile? {
        val document = """
            mutation UpdateReferralProfile(${'$'}paypalEmail: String, ${'$'}referralCode: String) {
                updateReferralProfile(paypalEmail: ${'$'}paypalEmail, referralCode: ${'$'}referralCode) {
                    referralCode
                    paypalEmail
                }
            }
        """.trimIndent()
        // Only include non-null variables
        val variables = mutableMapOf<String, Any?>().apply {
            paypalEmail?.let { put("paypalEmail", it) }
            referralCode?.let { put("referralCode", it) }
        }

        val responseType = object : TypeToken<ReferralProfileResponse>() {}.type
        val request = SimpleGraphQLRequest<ReferralProfileResponse>(
            document,
            variables,
            responseType,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.mutate(request)?.getReferralProfile
    }

    // Request for Fetching Earnings Summary
    suspend fun getEarningsSummary(): ReferralEarningsSummary? {
        val document = """
            query {
                getReferralEarningsSummary {
                    currentMonthEarnings
                    totalCustomerCount
                    transactions {
                        customerCount
                        earnings
                        leadsCount
                        transactionMonth
                        visitorCount
                    }
                    totalLeadsCount
                    nextPayDay
                    totalEarningsPaid
                    totalVisitorCount
                }
            }
        """.trimIndent()

        val responseType = object : TypeToken<ReferralEarningsSummaryResponse>() {}.type
        val request = SimpleGraphQLRequest<ReferralEarningsSummaryResponse>(
            document,
            emptyMap(),  // No variables needed for this query
            responseType,
            GsonVariablesSerializer()
        )

        return GrowthDayAPI.query(request)?.getReferralEarningsSummary
    }
}

data class ReferralProfileResponse(
    val getReferralProfile: ReferralProfile
)

data class ReferralEarningsSummaryResponse(
    val getReferralEarningsSummary: ReferralEarningsSummary
)
