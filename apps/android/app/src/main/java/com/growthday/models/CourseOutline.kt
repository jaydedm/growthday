package com.growthday.models

import com.amplifyframework.core.model.temporal.Temporal

data class CourseOutline(
    val courseId: String,
    val lessons: List<Lesson>,
    val chapters: List<Chapter>,
    val progress: Double,
    val completeTime: Temporal.DateTime? = null
)

data class Lesson(
    val lessonId: String,
    val title: String,
    val progress: Double,
    val completeTime: Temporal.DateTime? = null
)

data class Chapter(
    val chapterId: String,
    val title: String,
    val lessons: List<Lesson>,
    val progress: Double
)
