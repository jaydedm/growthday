package com.growthday.models

data class CourseOutline(
    val courseId: String,
    val lessons: List<Lesson>,
    val chapters: List<Chapter>,
    val progress: Double
)

data class Lesson(
    val lessonId: String,
    val title: String,
    val progress: Double
)

data class Chapter(
    val chapterId: String,
    val title: String,
    val lessons: List<Lesson>,
    val progress: Double
)
