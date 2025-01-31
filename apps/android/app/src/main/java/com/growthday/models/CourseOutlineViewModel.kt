package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.domain.repository.RecentlyPlayedRepository
import com.growthday.domain.usecase.GetCourseCertificateUseCase
import com.growthday.domain.usecase.GetMediaItemFlowUseCase
import com.growthday.extensions.getChildList
import com.growthday.extensions.getCustomMetadata
import com.growthday.models.state.CourseOutlineState
import com.growthday.services.api.queries.getEntity
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class CourseOutlineViewModel @Inject constructor(
    private val recentlyPlayedRepository: RecentlyPlayedRepository,
    private val getCourseCertificate: GetCourseCertificateUseCase,
    private val getMediaItemFlow: GetMediaItemFlowUseCase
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
        viewModelScope.launch {
            observeMediaItem()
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

    private suspend fun buildCourseOutline(
        course: Entity
    ) {
        var cert = outline.value?.certificate

        if (
            (cert == null && recentlyPlayed.value?.completeTime != null) ||
            (cert != null && cert.entityId != course.title)
        ) {
            cert = getCourseCertificate.invoke(course.title)
        }

        val children = course.getChildList()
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

        children.firstOrNull()?.rootEntityId?.let { id ->
            outline.update {
                CourseOutline(
                    courseId = id,
                    lessons = courseLessons,
                    chapters = chapters,
                    certificate = cert,
                    progress = recentlyPlayed.value?.playbackPercentage ?: 0.0,
                    completeTime = recentlyPlayed.value?.completeTime
                )
            }
        }
    }

    fun updateLessonProgress(lessonId: String, newProgress: Double) {
        progressUpdates.update { currentProgressMap ->
            currentProgressMap.toMutableMap().apply {
                this[lessonId] = newProgress
            }
        }
    }

    fun reset() {
        outline.value = null
        progressUpdates.value = emptyMap()
    }

    private suspend fun observeMediaItem() {
        getMediaItemFlow.invoke().collect {
            if (it != null) {
                val newParentId = it.getCustomMetadata()?.parentId
                if (newParentId != null && newParentId != courseEntity.value?.id) {
                    isLoading.value = true
                    getEntity(slugId = newParentId, withChildren = true)?.let {
                        courseEntity.value = it
                        buildCourseOutline(it)
                    }
                } else {
                    courseEntity.value?.let {
                        buildCourseOutline(it)
                    }
                }
                isLoading.value = false
            } else {
                reset()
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
                        buildCourseOutline(course)
                    }
                }
            }
        }
    }
}
