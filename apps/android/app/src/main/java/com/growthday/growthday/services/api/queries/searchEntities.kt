package com.growthday.growthday.services.api.queries

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.Entity

fun searchEntitiesRequest(limit: Int, query: String, offset: Int): SimpleGraphQLRequest<SearchResponse> {
    val queryDocument = (
        "query Search {" +
            "result: searchEntities(query: \"$query\", enableSuggestions: false, pageSize: $limit, pageStart: $offset) {" +
                "suggest," +
                "total," +
                "hits {" +
                    "_source {" +
                        "title," +
                        "entityType," +
                        "description," +
                        "visibility," +
                        "slugId," +
                        "rootSlugId," +
                        "order," +
                        "images {" +
                            "height," +
                            "imageType," +
                            "url," +
                            "width" +
                        "}" +
                    "}" +
                "}" +
            "}" +
        "}"
    )
    return SimpleGraphQLRequest<SearchResponse> (
        queryDocument,
        SearchResponse::class.java,
        GsonVariablesSerializer()
    )
}

data class SearchResponse(
    val result: OpenSearchResult,
) {
    data class OpenSearchResult(
        val suggest: String,
        val total: Long,
        val hits: List<SearchHit>
    ) {
        data class SearchHit(
            val _source: Entity,
        )
    }
}
