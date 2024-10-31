package com.growthday.utils

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.buildAnnotatedString
import androidx.core.text.HtmlCompat
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun HtmlTextComponent(
    modifier: Modifier = Modifier,
    html: String,
    textVariant: TextVariant = TextVariant.BodySmall,
    textColor: Color = MaterialTheme.colorScheme.onBackground,
    showHyphen: Boolean = false
) {
    val modifiedHtml = if (showHyphen) {
        html.replace("<li>", "<li> - ")
    } else {
        html
    }

    val spannedText = HtmlCompat.fromHtml(modifiedHtml, HtmlCompat.FROM_HTML_MODE_LEGACY)
    val annotatedString = buildAnnotatedString {
        append(spannedText.toString())
    }

    Text(
        text = annotatedString,
        style = typography(textVariant),
        color = textColor,
        modifier = modifier
    )
}
