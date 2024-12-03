package com.growthday.utils

import android.text.TextUtils
import android.widget.TextView
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.text.HtmlCompat
import com.growthday.styles.TextVariant

@Composable
fun SimpleHtmlTextComponent(
    modifier: Modifier = Modifier,
    html: String,
    textVariant: TextVariant = TextVariant.BodySmall,
    textColor: Color = MaterialTheme.colorScheme.onBackground,
) {
    AndroidView(
        modifier = modifier,
        factory = { context ->
            TextView(context).apply {
                setTextColor(textColor.toArgb())
                textSize = when (textVariant) {
                    TextVariant.BodySmall -> 14f
                    TextVariant.Body -> 16f
                    else -> 14f
                }
                setLineSpacing(1.2f, 1f)
                ellipsize = TextUtils.TruncateAt.END
            }
        },
        update = { textView ->
            textView.text = HtmlCompat.fromHtml(html, HtmlCompat.FROM_HTML_MODE_LEGACY)
        }
    )
}
