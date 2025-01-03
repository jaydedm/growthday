package com.growthday.utils

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.util.Patterns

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

/**
 * Extension function to clean up <p> tags in a given HTML string.
 * - Removes <p> tags if they contain only one word and nothing follows the tag in the content.
 * - If a <p> tag is the last meaningful element in the content, it will be removed as well.
 * - Preserves other <p> tags and their contents if more context or content follows them.
 */
fun String.cleanParagraphTags(): String {
    val lines = this.lines()
    val cleanedLines = mutableListOf<String>()

    for ((index, line) in lines.withIndex()) {
        val trimmedLine = line.trim()

        if (trimmedLine.matches(Regex("<p>\\s*\\w+\\s*</p>", RegexOption.IGNORE_CASE))) {
            val isLast = index == lines.lastIndex || lines.subList(index + 1, lines.size).all { it.isBlank() }
            if (isLast) {
                cleanedLines.add(trimmedLine.replace(Regex("</?p>", RegexOption.IGNORE_CASE), ""))
                continue
            }
        }
        cleanedLines.add(line)
    }

    return cleanedLines.joinToString("\n")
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

fun String.handleLink(context: Context, onDeeplink: (String) -> Unit) {
    if (Patterns.WEB_URL.matcher(this).matches()) {
        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(this))
        context.startActivity(intent)
    } else {
        onDeeplink(this)
    }
}
