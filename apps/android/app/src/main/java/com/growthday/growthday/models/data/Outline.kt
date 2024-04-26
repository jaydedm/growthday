package com.growthday.growthday.models.data

sealed class Outline {
    data class courseChapter(val courseChapter: CourseChapter) : Outline()
    data class courseLesson(val courseLesson: CourseLesson) : Outline()
}
