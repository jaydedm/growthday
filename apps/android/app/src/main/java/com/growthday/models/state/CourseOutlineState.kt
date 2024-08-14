package com.growthday.models.state

import com.growthday.models.CourseOutline

data class CourseOutlineState(
    val courseOutline: CourseOutline?,
    val parentId: String?,
    val isLoading: Boolean = false
)
