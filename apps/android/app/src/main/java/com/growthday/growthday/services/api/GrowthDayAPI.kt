package com.growthday.growthday.services.api

import android.util.Log
import com.amplifyframework.api.ApiException
import com.amplifyframework.api.graphql.GraphQLRequest
import com.amplifyframework.api.graphql.GraphQLResponse
import com.amplifyframework.kotlin.core.Amplify
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

object GrowthDayAPI {
    private val api = Amplify.API
    private const val TAG = "GrowthDayAPI"

    suspend fun <R: Any> query(request: GraphQLRequest<R>): R? {
        return try {
            val response = withContext(Dispatchers.IO) { api.query(request) }
            when (response.errors) {
                emptyList<GraphQLResponse.Error>() -> response.data
                else -> null
            }
        } catch (e: ApiException) {
            Log.e(TAG, e.toString())
            null
        }
    }
}

data class Items<T>(val items: List<T>)
