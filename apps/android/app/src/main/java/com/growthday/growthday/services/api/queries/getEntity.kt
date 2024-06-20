package com.growthday.growthday.services.api.queries

import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.GraphQLRequestOptions
import com.amplifyframework.api.aws.LeafSerializationBehavior
import com.amplifyframework.api.graphql.model.ModelQuery
import com.amplifyframework.core.model.includes
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityPath
import com.growthday.growthday.services.api.GrowthDayAPI

suspend fun getEntity(slugId: String, withChildren: Boolean = false): Entity? {
    // TODO: Req options needed?
    val reqOptions = object : GraphQLRequestOptions {
        override fun paginationFields(): MutableList<String> {
            return mutableListOf("nextToken")
        }

        override fun modelMetaFields(): MutableList<String> {
            return mutableListOf()
        }

        override fun listField(): String {
            return "items"
        }

        override fun maxDepth(): Int {
            return 4
        }

        override fun leafSerializationBehavior(): LeafSerializationBehavior {
            return LeafSerializationBehavior.ALL_FIELDS
        }
    }
    val req = when (withChildren) {
        true -> {
            ModelQuery.get<Entity, EntityPath>(Entity::class.java, slugId) {
                includes(
                    it.children.entities.children.entities,
                    it.children.entities.assets,
                    it.children.entities.children.entities.assets
                )
            }
        }

        else -> {
            ModelQuery.get<Entity, EntityPath>(Entity::class.java, slugId) {
                includes(
                    it.assets
                )
            }
        }
    }
    return GrowthDayAPI.query(
        (req as AppSyncGraphQLRequest).newBuilder()
            .modelClass(Entity::class.java)
            .requestOptions(reqOptions)
            .build()
    )
}
