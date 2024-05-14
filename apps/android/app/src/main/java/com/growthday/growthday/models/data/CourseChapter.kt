package com.growthday.growthday.models.data

import com.amplifyframework.datastore.generated.model.EntityType

data class CourseChapter(private val entity: Entity, val courseSlugId: String? = null): Entity() {
    override val id: String = entity.id
    override val slugId: String? = entity.slugId
    override val title: String = entity.title
    override val description: String? = entity.description
    override val entityType: EntityType? = entity.entityType
    override val images: ImageResponse? = entity.images
    override val playbackContents: PlaybackContents? = entity.playbackContents
    override val children: EntityResponse? = entity.children
    override val imageUrl: String? = entity.imageUrl

    val lessons: List<CourseLesson> = this.getCourseLessons()

    private fun getCourseLessons(): List<CourseLesson> {
        val children = children?.items ?: return emptyList()
        return children.map { CourseLesson(it, this.courseSlugId) }
    }
}
