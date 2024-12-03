package com.growthday.utils

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.core.text.HtmlCompat
import com.growthday.R
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun HtmlChatComponent(
    modifier: Modifier = Modifier,
    html: String,
    textVariant: TextVariant = TextVariant.BodySmall,
    textColor: Color = MaterialTheme.colorScheme.onBackground,
) {
    val spannedText = HtmlCompat.fromHtml(html, HtmlCompat.FROM_HTML_MODE_LEGACY)
    val annotatedString = buildAnnotatedString { append(spannedText.toString()) }

    val plainText = HtmlCompat.fromHtml(html, HtmlCompat.FROM_HTML_MODE_LEGACY).toString()
    val plainAnnotatedString = buildAnnotatedString { append(plainText) }

    var expanded by remember { mutableStateOf(false) }
    var isTextOverflow by remember { mutableStateOf(false) }

    Text(
        text = plainAnnotatedString,
        style = typography(textVariant),
        maxLines = Int.MAX_VALUE,
        onTextLayout = { textLayoutResult ->
            isTextOverflow = textLayoutResult.lineCount > 3
        },
        modifier = Modifier
            .padding(0.dp)
            .height(0.dp)
    )

    Column(modifier = modifier) {
        Text(
            text = annotatedString,
            style = typography(textVariant),
            color = textColor,
            maxLines = if (!expanded) 3 else Int.MAX_VALUE,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier
        )

        if (isTextOverflow) {
            Text(
                text = if (expanded) {
                    stringResource(R.string.see_less)
                } else {
                    stringResource(R.string.see_more)
                },
                color = MaterialTheme.colorScheme.primary,
                style = typography(TextVariant.BodySmall),
                modifier = Modifier
                    .padding(top = 4.dp)
                    .clickable { expanded = !expanded }
            )
        }
    }
}

