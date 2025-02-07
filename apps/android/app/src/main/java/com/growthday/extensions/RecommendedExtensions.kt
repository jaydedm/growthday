package com.growthday.extensions

import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecommendedItem
import com.growthday.services.api.queries.getEntity

suspend fun RecommendedItem.act(
    context: ActionContext,
    recommendationId: String,
    checkEntitlement: Boolean = true,
) {
    var entityId = id
    var withChildren = false

    if (rootEntityId != null) {
        entityId = rootEntityId
        withChildren = true
    }

    if (entityType == EntityType.COURSE) {
        withChildren = true
    }

    getEntity(slugId = entityId, withChildren = withChildren)?.act(
        context = context,
        fetchAdditionalFields = false,
        recommendationId = recommendationId,
        checkEntitlement = checkEntitlement
    )
}

fun RecommendedItem.getImageUrl(): String? {
    return images?.firstOrNull()?.url
}
