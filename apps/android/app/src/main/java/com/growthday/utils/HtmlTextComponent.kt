package com.growthday.utils

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.text.buildAnnotatedString
import androidx.core.text.HtmlCompat
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun HtmlTextComponent(html: String, isBold: Boolean = false) {
    val spannedText = HtmlCompat.fromHtml(html, HtmlCompat.FROM_HTML_MODE_LEGACY)
    val annotatedString = buildAnnotatedString {
        append(spannedText.toString())
    }
    Text(
        text = annotatedString,
        style = typography(
            textVariant = if (isBold) {
                TextVariant.SubHeading2
            } else {
                TextVariant.BodySmall
            }
        )
    )
}
