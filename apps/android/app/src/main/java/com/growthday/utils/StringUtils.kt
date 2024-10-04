package com.growthday.utils

fun String.initials(): String {
    val parts = this.split(" ").filter { it.isNotEmpty() }
    return if (parts.size > 1) {
        parts.take(2)
            .mapNotNull { it.firstOrNull()?.toString() }
            .joinToString("")
    } else {
        parts.firstOrNull()?.take(2) ?: ""
    }
}
