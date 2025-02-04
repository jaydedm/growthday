package com.growthday.services.api

import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.graphql.GraphQLRequest
import com.amplifyframework.api.graphql.GraphQLResponse
import com.amplifyframework.api.graphql.Operation
import com.amplifyframework.api.graphql.OperationType
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.api.graphql.model.ModelQuery
import com.amplifyframework.core.model.Model
import com.amplifyframework.core.model.ModelSchema
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.services.DataDogService
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.FlowPreview
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.flow.retryWhen
import kotlinx.coroutines.withContext

object GrowthDayAPI {
    private val api = Amplify.API
    private const val TAG = "GrowthDayAPI"
    private const val MAX_RETRIES = 3L
    private const val BASE_RETRY_DELAY_MS = 1000L

    inline fun <reified M : Model> buildBaseCustomListRequest(): AppSyncGraphQLRequest<PaginatedResult<M>> {
        return (ModelQuery.list(M::class.java) as AppSyncGraphQLRequest<PaginatedResult<M>>)
            .newBuilder()
            .modelSchema(ModelSchema.builder().name("").build())
            .build()
    }

    suspend fun <R : Any> query(request: GraphQLRequest<R>): R? {
        return try {
            val response = withContext(Dispatchers.IO) { api.query(request) }
            when (response.errors) {
                emptyList<GraphQLResponse.Error>() -> response.data
                else -> null
            }
        } catch (e: Exception) {
            logFailedRequest(
                request,
                e,
                RequestType.QUERY
            )
            null
        }
    }

    suspend fun <R : Any> mutate(request: GraphQLRequest<R>): R? {
        return try {
            val response = withContext(Dispatchers.IO) { api.mutate(request) }
            when (response.errors) {
                emptyList<GraphQLResponse.Error>() -> response.data
                else -> null
            }
        } catch (e: Exception) {
            logFailedRequest(
                request,
                e,
                RequestType.MUTATION
            )
            null
        }
    }

    @OptIn(ExperimentalCoroutinesApi::class, FlowPreview::class)
    suspend fun <M : Model> subscribe(request: GraphQLRequest<M>): Flow<GraphQLResponse<M>> {
        return try {
            api.subscribe(request)
                .retryWhen { cause, attempt ->
                    logRetrySubscription(attempt, request, cause)
                    delay(BASE_RETRY_DELAY_MS * (attempt + 1))
                    attempt < MAX_RETRIES
                }
        } catch (e: Exception) {
            logFailedRequest(request, e, RequestType.SUBSCRIPTION)
            val error = GraphQLResponse.Error(
                e.localizedMessage ?: e.message.orEmpty(), null, null, null
            )
            flowOf(GraphQLResponse(null, listOf(error)))
        }
    }

    private fun <M : Model> logRetrySubscription(
        attempt: Long,
        request: GraphQLRequest<M>,
        cause: Throwable,
    ) {
        DataDogService.logException(
            message = "$TAG - Subscription retry attempt ${attempt + 1} for request: $request failed with ${cause.localizedMessage}",
            throwable = cause,
            attributes = mapOf(
                "requestType" to RequestType.SUBSCRIPTION.toString(),
                "attempt" to (attempt + 1).toString()
            )
        )
    }

    private fun logFailedRequest(
        request: GraphQLRequest<*>,
        e: Exception,
        requestType: RequestType,
    ) {
        DataDogService.logException(
            message = "$TAG - Request failed",
            throwable = e,
            attributes = mapOf(
                "request" to request.toString(),
                "requestType" to requestType,
                "responseType" to request.responseType
            ),
        )
    }

    private enum class RequestType {
        QUERY,
        MUTATION,
        SUBSCRIPTION
    }
}

enum class CustomQueryOperation : Operation {
    LIST_CHALLENGE_PROGRESS_BY_OWNER_AND_END_TIME,
    LIST_COMMENT_BY_TYPE,
    LIST_ENTITY_BY_ENTITY_TYPE_AND_PUBLISH_AT,
    LIST_ENTITY_LIKE_BY_ENTITY_ID_AND_USER_PROFILE_ID,
    LIST_RECENTLY_PLAYED_BY_ENTITY_ID,
    LIST_CHECKLIST_ITEM_BY_OWNER_AND_DATE,
    LIST_CHECKLIST_ITEM_BY_OWNER_AND_FREQUENCY_AND_WEEKDAY,
    LIST_RECENTLY_PLAYED_BY_OWNER_AND_LAST_PLAYED_AT,
    LIST_DAILY_LIFESCORE_BY_OWNER_AND_CREATED_AT,
    LIST_MONTHLY_LIFESCORE_BY_OWNER_AND_CREATED_AT,
    LIST_GROWTH_COIN_TRANSACTION_BY_SOURCE_AND_CREATED_AT,
    LIST_GROWTH_COIN_TRANSACTION_BY_OWNER_AND_SOURCE_EVENT_AND_CREATED_AT,
    LIST_GROWTH_COIN_TRANSACTION_BY_OWNER_AND_CREATED_AT,
    LIST_JOURNAL_BY_OWNER,
    LIST_JOURNAL_BY_PARENT_ID,
    LIST_USER_PROFILE_BY_PUBLIC_PROFILE_ID;

    override fun getOperationType(): OperationType {
        return OperationType.QUERY
    }
}

enum class ModelSortDirection {
    ASC,
    DESC
}
