package com.growthday.growthday.models.data

import androidx.media3.common.MediaItem
import com.amplifyframework.datastore.generated.model.EntityType

data class Course(private val entity: Entity) : Entity(), Playable {
    override val id: String = entity.id
    override val slugId: String? = entity.slugId
    override val title: String = entity.title
    override val description: String? = entity.description
    override val entityType: EntityType? = entity.entityType
    override val images: ImageResponse? = entity.images
    override val playbackContents: PlaybackContents? = entity.playbackContents
    override val children: EntityResponse? = entity.children
    override val imageUrl: String? = entity.imageUrl
    override val mediaItems: List<MediaItem?> = computeMediaItems()

    override fun performAction(context: ActionContext) {
        context.player?.apply {
            reset()
            initialize(context.appContext, this@Course.mediaItems)
        }
        context.navController?.popBackStack()
    }

    val outline: List<Outline?> = buildOutline()

    private fun buildOutline(): List<Outline?> {
        if (entityType != EntityType.COURSE) return emptyList()
        return children?.items?.mapNotNull { child ->
            when(child.entityType) {
                EntityType.COURSE_LESSON -> Outline.courseLesson(CourseLesson(child, this.slugId))
                EntityType.COURSE_CHAPTER -> Outline.courseChapter(CourseChapter(child, this.slugId))
                else -> null
            }
        } ?: emptyList()
    }

    private fun computeMediaItems(): List<MediaItem?> {
        if (entityType != EntityType.COURSE) return emptyList()
        val lessons = mutableListOf<CourseLesson>()
        children?.items?.forEach { child ->
            when (child.entityType) {
                EntityType.COURSE_LESSON -> lessons.add(
                    CourseLesson(
                        child,
                        this.slugId
                    )
                )

                EntityType.COURSE_CHAPTER -> {
                    val chapter = CourseChapter(child, this.slugId)
                    chapter.lessons.forEach { lessons.add(it) }
                }

                else -> {}
            }
        }
        return lessons.map { it.mediaItems.firstOrNull() }
    }
}
