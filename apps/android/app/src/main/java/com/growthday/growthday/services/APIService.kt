package com.growthday.growthday.services

import android.util.Log
import com.amplifyframework.api.ApiException
import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.GraphQLRequest
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.DailyFire
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.growthday.GetDailyFireQuery

class APIService {
    // Q: If configuring data store sync expression, do only the configured models sync, or does everything still sync?
    suspend fun getDailyFire(): DailyFire? {
        AuthenticatedC
        val dateString = "2024-01-30"
        return try {
            val queryString = GetDailyFireQuery.OPERATION_DOCUMENT
            val request: GraphQLRequest<DailyFire> = SimpleGraphQLRequest(
                queryString,
                mapOf("date" to dateString),
                DailyFire::class.java,
                GsonVariablesSerializer()
            )
            val response = Amplify.API.query(request)
            Log.d("MyAmplifyApp", "Query response = $response")
            response.data
        } catch (error: ApiException) {
            Log.e("MyAmplifyApp", "Query failed", error)
            null
        }
    }
}