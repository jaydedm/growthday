package com.growthday.growthday.utils.graphql.queries

import com.growthday.growthday.utils.graphql.CustomGraphQLOperation

data class SearchEntitiesWithChildren(
    val filter: String? = null,
    val sort: String? = null,
    val limit: Int? = 15,
    val nextToken: String? = null
) : CustomGraphQLOperation{
    override var document = buildDocument()
    override fun buildDocument() : String {
        return (
            "searchEntities(filter: $filter, sort: $sort, limit: $limit, nextToken: $nextToken) {" +
                "nextToken, " +
                "total, " +
                "items {" +
                    "id, " +
                    "slugId, " +
                    "title, " +
                    "description, " +
                    "entityType, " +
                    "images(filter: {imageType: {eq: BACKGROUND}}) {" +
                        "items {" +
                            "url" +
                        "}" +
                    "}" +
                    "playbackContents(filter: {assetType: {eq: WISTIA_ID}}) {" +
                        "items {" +
                            "locator," +
                            "assetType" +
                        "}" +
                    "}" +
                    "children {" +
                        "items {" +
                            "id," +
                            "slugId," +
                            "title," +
                            "description," +
                            "entityType," +
                            "images(filter: {imageType: {eq: BACKGROUND}}) { " +
                                "items {" +
                                    "url" +
                                "}" +
                            "}" +
                            "playbackContents(filter: {assetType: {eq: WISTIA_ID}}) {" +
                                "items {" +
                                    "locator," +
                                    "assetType" +
                                "}" +
                            "}" +
                            "children {" +
                                "items {" +
                                    "id," +
                                    "slugId," +
                                    "title," +
                                    "description," +
                                    "entityType," +
                                    "images(filter: {imageType: {eq: BACKGROUND}}) { " +
                                        "items {" +
                                            "url" +
                                        "}" +
                                    "}" +
                                    "playbackContents(filter: {assetType: {eq: WISTIA_ID}}) {" +
                                        "items {" +
                                            "locator," +
                                            "assetType" +
                                        "}" +
                                    "}" +
                                "}" +
                            "}" +
                        "}" +
                    "}" +
                "}" +
            "}"
        )
    }
}
