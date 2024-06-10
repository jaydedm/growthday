package com.growthday.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.Asset

fun listEntityAssets(entityId: String): SimpleGraphQLRequest<ListEntityAssetsResponse> {
    val queryDocument = (
        "query ListEntityAssets {" +
            "assets: listAssetByEntityId(entityId: \"$entityId\") {" +
                "items {" +
                    "assetType," +
                    "locator," +
                "}" +
            "}" +
        "}"
    )
    return SimpleGraphQLRequest<ListEntityAssetsResponse> (
        queryDocument,
        ListEntityAssetsResponse::class.java,
        GsonVariablesSerializer()
    )
}

data class ListEntityAssetsResponse(
    val assets: AssetList
) {
    data class AssetList(
        val items: List<Asset>
    )
}
