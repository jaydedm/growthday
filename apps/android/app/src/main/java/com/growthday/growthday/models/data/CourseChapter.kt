package com.growthday.growthday.models.data

import com.amplifyframework.datastore.generated.model.EntityType

data class CourseChapter(private val entity: Entity) : Entity() {
    override val slugId: String = entity.slugId
    override val title: String = entity.title
    override val description: String = entity.description
    override val entityType: EntityType = entity.entityType
    override var children: List<Entity>? = entity.children
    override val rootSlugId: String? = entity.rootSlugId
    override val imageUrl: String? = entity.imageUrl

    var lessons: List<CourseLesson> = children?.map { CourseLesson(it) } ?: emptyList()
}
