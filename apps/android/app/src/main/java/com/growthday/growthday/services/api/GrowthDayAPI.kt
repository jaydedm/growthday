package com.growthday.growthday.services.api

import android.util.Log
import com.amplifyframework.api.ApiException
import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.aws.GraphQLRequestOptions
import com.amplifyframework.api.aws.LeafSerializationBehavior
import com.amplifyframework.api.aws.SelectionSet
import com.amplifyframework.api.graphql.GraphQLRequest
import com.amplifyframework.api.graphql.GraphQLResponse
import com.amplifyframework.api.graphql.Operation
import com.amplifyframework.api.graphql.OperationType
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.api.graphql.model.ModelQuery
import com.amplifyframework.core.model.Model
import com.amplifyframework.core.model.ModelSchema
import com.amplifyframework.core.model.includes
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityPath
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.amplifyframework.kotlin.core.Amplify
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

object GrowthDayAPI {
    private val api = Amplify.API
    private const val TAG = "GrowthDayAPI"

    inline fun <reified M : Model> buildBaseListRequest(): AppSyncGraphQLRequest<PaginatedResult<M>> {
        return (ModelQuery.list(M::class.java) as AppSyncGraphQLRequest<PaginatedResult<M>>)
            .newBuilder()
            .modelSchema(ModelSchema.builder().name("").build())
            .build()
    }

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

    suspend fun <R: Any> mutate(request: GraphQLRequest<R>) {
        try {
            val res = withContext(Dispatchers.IO) { api.mutate(request) }
            Log.d(TAG, res.toString())
        } catch (e: ApiException) {
            Log.e(TAG, e.toString())
        }
    }
}

enum class CustomQueryOperation: Operation {
    LIST_RECENTLY_PLAYED_BY_ENTITY_ID,
    LIST_RECENTLY_PLAYED_BY_OWNER_AND_LAST_PLAYED_AT,
    LIST_ENTITY_BY_ENTITY_TYPE_AND_PUBLISH_AT;

    override fun getOperationType(): OperationType {
        return OperationType.QUERY
    }
}

data class Items<T>(val items: List<T>)
