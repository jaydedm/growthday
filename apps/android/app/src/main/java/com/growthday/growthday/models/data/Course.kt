package com.growthday.growthday.models.data

import androidx.media3.common.MediaItem
import com.amplifyframework.datastore.generated.model.EntityImage
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.growthday.services.api.GrowthDayAPI
import com.growthday.growthday.services.api.requests.getCourse

data class Course(private val entity: Entity) : Entity(), Searchable {
    override val slugId: String = entity.slugId
    override val title: String = entity.title
    override val description: String = entity.description
    override val entityType: EntityType = entity.entityType
    override val images: List<EntityImage>? = entity.images
    override var children: List<Entity>? = entity.children
    override var mediaItems: List<MediaItem?> = emptyList()

    override suspend fun act(context: ActionContext) {
        context.player?.apply {
            if (children != null) {
                reset()
                initialize(
                    context.appContext,
                    computeMediaItems(children!!)
                )
            } else {
                GrowthDayAPI.query(getCourse(slugId))?.let { res ->
                    res.course.children?.entities?.items?.let { childEntities ->
                        reset()
                        initialize(
                            context.appContext,
                            computeMediaItems(childEntities.map { Entity(it) })
                        )
                    }
                }
            }
        }
    }

    private fun computeMediaItems(childEntities: List<Entity>): List<MediaItem?> {
        return childEntities.flatMap {
            when (it.entityType) {
                EntityType.COURSE_LESSON ->
                    listOf(CourseLesson(it).mediaItems.firstOrNull())

                EntityType.COURSE_CHAPTER ->
                    CourseChapter(it).lessons.flatMap { lesson ->
                        lesson.mediaItems
                    }

                else -> emptyList<MediaItem>()
            }
        }
    }
}
