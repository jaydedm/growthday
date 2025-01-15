package com.growthday.utils

import android.net.Uri
import android.text.style.URLSpan
import android.view.MotionEvent
import android.widget.TextView
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.offset
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.text.HtmlCompat
import com.growthday.navigation.LocalAuthNavController
import com.growthday.styles.TextVariant

@Composable
fun CustomHtmlTextComponent(
    modifier: Modifier = Modifier,
    html: String,
    textVariant: TextVariant = TextVariant.BodySmall,
    textColor: Color = MaterialTheme.colorScheme.onBackground,
    linkColor: Color = MaterialTheme.colorScheme.primary,
) {
    val navController = LocalAuthNavController.current
    val processedHtml = preprocessHtml(html)
    val parts = processedHtml.split(Regex("<hr */?>", RegexOption.IGNORE_CASE))

    Column(modifier = modifier) {
        parts.forEachIndexed { index, part ->
            AndroidView(
                factory = { context ->
                    TextView(context).apply {
                        setTextColor(textColor.toArgb())
                        textSize = when (textVariant) {
                            TextVariant.BodySmall -> 14f
                            TextVariant.Body -> 16f
                            else -> 14f
                        }
                        setLineSpacing(1f, 1f)
                        movementMethod = object : android.text.method.LinkMovementMethod() {
                            // Handle URL tap
                            override fun onTouchEvent(
                                widget: TextView,
                                buffer: android.text.Spannable,
                                event: MotionEvent
                            ): Boolean {
                                if (event.action == MotionEvent.ACTION_UP) {
                                    val link = buffer.getSpans(
                                        widget.selectionStart,
                                        widget.selectionEnd,
                                        URLSpan::class.java
                                    ).firstOrNull()
                                    link?.url?.let { url ->
                                        val uri = Uri.parse(url)
                                        if (uri.host == "app.growthday.com") {
                                            uri.path?.let { path ->
                                                try {
                                                    navController.navigate(uri)
                                                } catch (e: Exception) {
                                                    println(e.message)
                                                }
                                            }
                                            return true
                                        } else {
                                            return super.onTouchEvent(
                                                widget,
                                                buffer,
                                                event
                                            )
                                        }
                                        widget.invalidate()
                                    }
                                }
                                return super.onTouchEvent(widget, buffer, event)
                            }
                        }
                        textAlignment = TextView.TEXT_ALIGNMENT_TEXT_START
                        setPadding(0, 0, 0, 0)
                    }
                },
                update = { textView ->
                    val formattedHtml =
                        HtmlCompat.fromHtml(part.trim(), HtmlCompat.FROM_HTML_MODE_LEGACY)
                    textView.text = formattedHtml
                    textView.setLinkTextColor(linkColor.toArgb())
                }
            )

            if (index < parts.size - 1) {
                HorizontalDivider(
                    modifier = Modifier.offset(y = (-20).dp),
                    thickness = 1.dp,
                    color = textColor
                )
            }
        }
    }
}

/**
 * Preprocess HTML to fix issues that Android doesn't handle well.
 */
fun preprocessHtml(html: String): String {
    var processedHtml = html


    // Automatically wrap plain URLs in <a> tags if they are not already links
    // Prepend with https:// if not present in the url string
    processedHtml = processedHtml.replace(
        Regex("""(?<!href=["'])(https?://[^\s<]+|www\.[^\s<]+)""")
    ) { matchResult ->
        val url = matchResult.value
        val processedUrl = if (!url.startsWith("http://") && !url.startsWith("https://")) {
            "https://$url"
        } else {
            url
        }
        """<a href="$processedUrl">$url</a>"""
    }

    // Remove <p> tags inside <li> to avoid extra padding or margins in lists
    processedHtml =
        processedHtml.replace(Regex("<li>\\s*<p>(.*?)</p>\\s*</li>", RegexOption.DOT_MATCHES_ALL)) {
            "<li>${it.groups[1]?.value}</li>"
        }

    // Process ordered lists (<ol>) to convert <li> into numbered items with <br> for spacing
    // Example:
    // Input: <ol><li>Item 1</li><li>Item 2</li></ol>
    // Output: 1. Item 1<br><br>2. Item 2<br><br>
    processedHtml = processedHtml.replace(
        Regex("<ol>(.*?)</ol>", RegexOption.DOT_MATCHES_ALL)
    ) { matchResult ->
        Regex("<li>(.*?)</li>", RegexOption.DOT_MATCHES_ALL)
            .findAll(matchResult.value)
            .mapIndexed { index, item ->
                "${index + 1}. ${item.groups[1]?.value}<br><br>"
            }
            .joinToString("")
    }

    // Process unordered lists (<ul>) to convert <li> into bullets with <br> for spacing
    // Example:
    // Input: <ul><li>Item 1</li><li>Item 2</li></ul>
    // Output: • Item 1<br><br>• Item 2<br><br>
    processedHtml = processedHtml.replace(
        Regex("<ul>(.*?)</ul>", RegexOption.DOT_MATCHES_ALL)
    ) { matchResult ->
        Regex("<li>(.*?)</li>", RegexOption.DOT_MATCHES_ALL)
            .findAll(matchResult.value)
            .map { "• ${it.groups[1]?.value}<br><br>" }
            .joinToString("")
    }

    return processedHtml
}
