package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import androidx.media3.common.MediaItem
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.growthday.extensions.fetchAssets
import com.growthday.extensions.getChildList
import com.growthday.extensions.getCustomMetadata
import com.growthday.models.state.CourseOutlineState
import com.growthday.services.api.queries.getEntity
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.onStart
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

class CourseOutlineViewModel : ViewModel() {

    private val outline = MutableStateFlow<CourseOutline?>(null)
    private val progressUpdates = MutableStateFlow<Map<String, Double>>(emptyMap())
    private val isLoading = MutableStateFlow(false)
    private val courseEntity = MutableStateFlow<Entity?>(null)

    val state: StateFlow<CourseOutlineState> =
        combine(outline, progressUpdates, isLoading) { courseOutline, progressMap, loading ->
            courseOutline?.let {
                val updatedLessons = it.lessons.map { lesson ->
                    lesson.copy(progress = progressMap[lesson.lessonId] ?: lesson.progress)
                }
                val updatedChapters = it.chapters.map { chapter ->
                    val updatedChapterLessons = chapter.lessons.map { lesson ->
                        lesson.copy(progress = progressMap[lesson.lessonId] ?: lesson.progress)
                    }
                    chapter.copy(lessons = updatedChapterLessons)
                }
                CourseOutlineState(
                    courseOutline = it.copy(lessons = updatedLessons, chapters = updatedChapters),
                    parentId = it.courseId,
                    isLoading = loading
                )
            } ?: CourseOutlineState(null, null, loading)
        }.stateIn(
            viewModelScope,
            SharingStarted.Lazily,
            CourseOutlineState(null, null)
        )

    fun fetchCourseOutline(currentMediaItem: MediaItem?, recentlyPlayed: RecentlyPlayed?) {
        viewModelScope.launch {
            val newParentId = currentMediaItem?.getCustomMetadata()?.parentId
            if (newParentId != null && newParentId != state.value.parentId) {
                flow {
                    emit(getEntity(slugId = newParentId, withChildren = true))
                }.onStart {
                    isLoading.value = true
                }.collect { course ->
                    course?.let {
                        courseEntity.value = course
                        buildCourseOutline(it.getChildList(), recentlyPlayed)
                    }
                    isLoading.value = false
                }
            } else {
                courseEntity.value?.getChildList()?.let {
                    buildCourseOutline(it, recentlyPlayed)
                }
            }
        }
    }

    private suspend fun buildCourseOutline(
        children: List<Entity>,
        recentlyPlayed: RecentlyPlayed? = null,
    ) {
        val chapters = mutableListOf<Chapter>()
        val courseLessons = mutableListOf<Lesson>()
        val newProgressUpdates = mutableMapOf<String, Double>()

        children.sortedBy { it.order }.forEach { child ->
            when (child.entityType) {
                EntityType.COURSE_CHAPTER -> {
                    val chapterLessons = child.getChildList()
                        .sortedBy { it.order }
                        .mapNotNull { lesson ->
                            if (lesson.fetchAssets().isNotEmpty()) {
                                val progress = recentlyPlayed?.children
                                    ?.firstOrNull { it.entityId == lesson.slugId }
                                    ?.playbackPercentage ?: 0.0

                                newProgressUpdates[lesson.slugId] = progress

                                Lesson(
                                    lessonId = lesson.slugId,
                                    title = lesson.title,
                                    progress = progress
                                )
                            } else {
                                null
                            }
                        }
                    chapters.add(
                        Chapter(
                            chapterId = child.slugId,
                            title = child.title,
                            lessons = chapterLessons,
                            progress = chapterLessons.sumOf { it.progress }
                                .div(chapterLessons.size)
                        )
                    )
                }

                EntityType.COURSE_LESSON -> {
                    if (child.fetchAssets().isNotEmpty()) {
                        val progress = recentlyPlayed?.children
                            ?.firstOrNull { it.entityId == child.slugId }
                            ?.playbackPercentage ?: 0.0

                        newProgressUpdates[child.slugId] = progress

                        courseLessons.add(
                            Lesson(
                                lessonId = child.slugId,
                                title = child.title,
                                progress = progress
                            )
                        )
                    }
                }

                else -> {}
            }
        }

        progressUpdates.update { currentProgressMap ->
            currentProgressMap.toMutableMap().apply {
                putAll(newProgressUpdates)
            }
        }

        outline.update {
            CourseOutline(
                courseId = children.first().rootSlugId,
                lessons = courseLessons,
                chapters = chapters,
                progress = recentlyPlayed?.playbackPercentage ?: 0.0
            )
        }
    }

    fun updateLessonProgress(lessonId: String, newProgress: Double) {
        progressUpdates.update { currentProgressMap ->
            currentProgressMap.toMutableMap().apply {
                this[lessonId] = newProgress
            }
        }
    }
}
