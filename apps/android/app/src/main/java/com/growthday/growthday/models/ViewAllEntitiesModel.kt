package com.growthday.growthday.models

import android.util.Log
import androidx.lifecycle.MutableLiveData
import com.amplifyframework.api.ApiException
import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.kotlin.api.KotlinApiFacade
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.growthday.models.data.Entity
import com.growthday.growthday.models.data.FetchStatus
import com.growthday.growthday.utils.graphql.queries.SearchEntitiesWithChildren
import org.jetbrains.annotations.NonNls

class ViewAllEntitiesModel(private val api: KotlinApiFacade = Amplify.API) {
    private val tag = "ViewAllEntitiesModel"

    val entityType = MutableLiveData<EntityType?>(null)
    val allEntities = MutableLiveData(emptyList<Entity>())
    val status = MutableLiveData(FetchStatus.LOADING_DATA)
    private val nextToken = MutableLiveData<String?>(null)
    private var total = MutableLiveData<Int?>(null)

    private fun buildQueryDocument(limit: Int? = 30): String {
        val searchEntitiesByType = SearchEntitiesWithChildren(
            filter = "{entityType:{eq: \"${entityType.value.toString()}\"}}",
            limit = limit,
            nextToken = if (nextToken.value == null) null else "\"${nextToken.value}\""
        ).document
        return (
            "query GetEntitiesByType {" +
                "entities: $searchEntitiesByType" +
            "}"
        )
    }

    suspend fun getEntitiesByType(type: EntityType) {
        entityType.value = type
        val document = buildQueryDocument()
        try {
            val res = api.query(
                SimpleGraphQLRequest<SearchResponse>(
                    document,
                    SearchResponse::class.java,
                    GsonVariablesSerializer()
                )
            )
            nextToken.value = res.data.entities.nextToken
            total.value = res.data.entities.total
            allEntities.postValue(res.data.entities.items.map {
                it.transform()
            })
            status.postValue(FetchStatus.SUCCESS)
        } catch (e: ApiException) {
            status.postValue(FetchStatus.ERROR)
            Log.e(tag, e.toString())
        }
    }

    suspend fun nextPage() {
        if (total.value == allEntities.value?.size) {
            return
        }
        val document = buildQueryDocument(limit = 15)
        val currentEntities = allEntities.value
        try {
            @NonNls val res = api.query(
                SimpleGraphQLRequest<SearchResponse>(
                    document,
                    SearchResponse::class.java,
                    GsonVariablesSerializer()
                )
            )
            val updatedEntities = currentEntities?.plus(res.data.entities.items.map {
                it.transform()
            })
            nextToken.value = res.data.entities.nextToken
            allEntities.postValue(updatedEntities)
        } catch (e: ApiException) {
            e.message?.let { Log.e(tag, it) }
        }
    }
}
