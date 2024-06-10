package com.growthday.growthday.models.data

import androidx.media3.common.MediaItem
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.growthday.services.api.GrowthDayAPI
import com.growthday.growthday.services.api.requests.getCourse

data class CourseChapter(private val entity: Entity) : Entity(), Searchable {
    override val slugId: String = entity.slugId
    override val title: String = entity.title
    override val description: String = entity.description
    override val entityType: EntityType = entity.entityType
    override var children: List<Entity>? = entity.children
    override val rootSlugId: String? = entity.rootSlugId
    override val imageUrl: String? = entity.imageUrl
    override var mediaItems: List<MediaItem?> = emptyList()

    var lessons: List<CourseLesson> = children?.map { CourseLesson(it) } ?: emptyList()

    override suspend fun act(context: ActionContext) {
        GrowthDayAPI.query(getCourse(rootSlugId!!))?.let { res ->
            Course(Entity(res.course)).act(context)
        }
    }
}
