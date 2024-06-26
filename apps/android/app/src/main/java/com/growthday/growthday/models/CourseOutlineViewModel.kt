package com.growthday.growthday.models

import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import androidx.media3.common.MediaItem
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.growthday.growthday.extensions.fetchAssets
import com.growthday.growthday.extensions.getChildList
import com.growthday.growthday.extensions.getCustomMetadata
import com.growthday.growthday.models.mediaPlayer.MediaPlayerViewModel
import com.growthday.growthday.services.api.queries.getEntity
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.MainScope
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class CourseOutlineViewModel : ViewModel() {
    val outline = MutableLiveData<CourseOutline?>(null)
    private val courseEntity = MutableLiveData<Entity?>(null)

    fun clear() {
        courseEntity.postValue(null)
        outline.postValue(null)
    }

    suspend fun updateOutline(currentMediaItem: MediaItem?, recentlyPlayed: RecentlyPlayed?) {
        val course = courseEntity.value
        val parentId = currentMediaItem?.getCustomMetadata()?.parentId
        if (outline.value != null && course != null && parentId == course.slugId) {
            buildCourseOutline(course.getChildList(), recentlyPlayed)
        } else {
            parentId?.let {
                getEntity(slugId = it, withChildren = true)?.let { course ->
                    courseEntity.value = course
                    buildCourseOutline(course.getChildList(), recentlyPlayed)
                }
            }
        }
    }

    private suspend fun buildCourseOutline(
        children: List<Entity>,
        recentlyPlayed: RecentlyPlayed? = null
    ) {
        val chapters: MutableList<CourseOutline.Chapter> = mutableListOf()
        val courseLessons: MutableList<CourseOutline.Lesson> = mutableListOf()
        children.sortedBy { it.order }.map { child ->
            when (child.entityType) {
                EntityType.COURSE_CHAPTER -> {
                    val chapterLessons: MutableList<CourseOutline.Lesson> = mutableListOf()
                    chapterLessons.addAll(
                        child.getChildList().sortedBy { it.order }.mapNotNull { lesson ->
                            if (lesson.fetchAssets().isNotEmpty()) {
                                CourseOutline.Lesson(
                                    lessonId = lesson.slugId,
                                    title = lesson.title,
                                    progress = MutableLiveData(
                                        recentlyPlayed?.children?.firstOrNull { it.entityId == lesson.slugId }?.playbackPercentage
                                            ?: 0.0
                                    )
                                )
                            } else {
                                null
                            }
                        }
                    )
                    chapters.add(
                        CourseOutline.Chapter(
                            chapterId = child.slugId,
                            title = child.title,
                            lessons = chapterLessons,
                            progress = MutableLiveData(
                                chapterLessons.sumOf { it.progress.value ?: 0.0 }
                                    .div(chapterLessons.size)
                            )
                        )
                    )
                }

                EntityType.COURSE_LESSON -> {
                    if (child.fetchAssets().isNotEmpty()) {
                        courseLessons.add(
                            CourseOutline.Lesson(
                                lessonId = child.slugId,
                                title = child.title,
                                progress = MutableLiveData(
                                    recentlyPlayed?.children?.firstOrNull { it.entityId == child.slugId }?.playbackPercentage
                                        ?: 0.0
                                )
                            )
                        )
                    } else {
                        null
                    }
                }
                else -> {}
            }
        }
        withContext(Dispatchers.Main) {
            outline.postValue(
                CourseOutline(
                    courseId = children.first().rootSlugId,
                    lessons = courseLessons,
                    chapters = chapters,
                    progress = MutableLiveData(
                        recentlyPlayed?.playbackPercentage ?: 0.0
                    )
                )
            )
        }
    }
}

data class CourseOutline(
    val courseId: String,
    val lessons: List<Lesson>,
    val chapters: List<Chapter>,
    val progress: MutableLiveData<Double>
) {
    data class Lesson(
        val lessonId: String,
        val title: String,
        val progress: MutableLiveData<Double>
    ) {
        suspend fun play() {
            progress.postValue(0.0)
            MediaPlayerViewModel.instance?.changeTrack(lessonId)
        }
    }
    data class Chapter(
        val chapterId: String,
        val title: String,
        val lessons: List<Lesson>,
        val progress: MutableLiveData<Double>
    )
}
