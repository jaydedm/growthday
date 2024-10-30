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

fun String.removeHtmlTagsAndEntities(): String {
    val entityMap = mapOf(
        "&nbsp;" to " ",
        "&amp;" to "&",
        "&lt;" to "<",
        "&gt;" to ">",
        "&quot;" to "\"",
        "&#39;" to "'",
        "&#8211;" to "–",
        "&#8212;" to "—",
        "&#8230;" to "..."
    )
    return entityMap.entries.fold(
        this.replace(
            Regex("<[^>]*>"),
            ""
        )
    ) { text, (entity, replacement) ->
        text.replace(entity, replacement)
    }
}
