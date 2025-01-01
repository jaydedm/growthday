package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import androidx.media3.common.MediaItem
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.domain.repository.RecentlyPlayedRepository
import com.growthday.extensions.getChildList
import com.growthday.extensions.getCustomMetadata
import com.growthday.models.state.CourseOutlineState
import com.growthday.services.api.queries.getEntity
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.onStart
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class CourseOutlineViewModel @Inject constructor(
    private val recentlyPlayedRepository: RecentlyPlayedRepository
) : ViewModel() {

    private val outline = MutableStateFlow<CourseOutline?>(null)
    private val progressUpdates = MutableStateFlow<Map<String, Double>>(emptyMap())
    private val isLoading = MutableStateFlow(false)
    private val courseEntity = MutableStateFlow<Entity?>(null)
    private val recentlyPlayed = recentlyPlayedRepository.lastUpdatedRecentlyPlayed

    init {
        viewModelScope.launch {
            updateOutlineWithProgress()
        }
    }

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

    fun fetchCourseOutline(currentMediaItem: MediaItem?) {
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
                        buildCourseOutline(it.getChildList())
                    }
                    isLoading.value = false
                }
            } else {
                courseEntity.value?.getChildList()?.let {
                    buildCourseOutline(it)
                }
            }
        }
    }

    private suspend fun buildCourseOutline(
        children: List<Entity>
    ) {
        val chapters = mutableListOf<Chapter>()
        val courseLessons = mutableListOf<Lesson>()
        val newProgressUpdates = mutableMapOf<String, Double>()

        children.sortedBy { it.order }.forEach { child ->
            when (child.entityType) {
                EntityType.COURSE_CHAPTER -> {
                    val chapterLessons = child.getChildList()
                        .sortedBy { it.order }
                        .map { lesson ->
                            val recentlyPlayedLesson = recentlyPlayed.value?.children
                                ?.firstOrNull { it.entityId == lesson.id }

                            val progress = recentlyPlayedLesson?.playbackPercentage ?: 0.0
                            val completeTime = recentlyPlayedLesson?.completeTime
                            newProgressUpdates[lesson.id] = progress
                            Lesson(
                                lessonId = lesson.id,
                                title = lesson.title,
                                progress = progress,
                                completeTime = completeTime
                            )
                        }
                    chapters.add(
                        Chapter(
                            chapterId = child.id,
                            title = child.title,
                            lessons = chapterLessons,
                            progress = chapterLessons.sumOf { it.progress }
                                .div(chapterLessons.size)
                        )
                    )
                }

                EntityType.COURSE_LESSON -> {
                    val recentlyPlayedLesson = recentlyPlayed.value?.children
                        ?.firstOrNull { it.entityId == child.id }

                    val progress = recentlyPlayedLesson?.playbackPercentage ?: 0.0
                    val completeTime = recentlyPlayedLesson?.completeTime
                    newProgressUpdates[child.id] = progress

                    courseLessons.add(
                        Lesson(
                            lessonId = child.id,
                            title = child.title,
                            progress = progress,
                            completeTime = completeTime
                        )
                    )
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
                courseId = children.first().rootEntityId,
                lessons = courseLessons,
                chapters = chapters,
                progress = recentlyPlayed.value?.playbackPercentage ?: 0.0,
                completeTime = recentlyPlayed.value?.completeTime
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

    // Whenever the last-updated RecentlyPlayed object receives an update,
    // update the course outline with the new progress
    private suspend fun updateOutlineWithProgress() {
        recentlyPlayed.collect {
            it?.let { recentlyPlayed ->
                courseEntity.value?.let { course ->
                    if (course.id == recentlyPlayed.entityId) {
                        buildCourseOutline(course.getChildList())
                    }
                }
            }
        }
    }
}
