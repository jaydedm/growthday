package com.growthday.views.player

import androidx.compose.foundation.clickable
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun MediaItemDescriptionButton(
    expanded: Boolean,
    setExpanded: (Boolean) -> Unit = {},
) {
    Text(
        text = if (expanded) "View Less" else "View More",
        color = MaterialTheme.colorScheme.primary,
        style = typography(TextVariant.BodySmall),
        textAlign = TextAlign.Right,
        modifier = Modifier
            .clickable {
                setExpanded(!expanded)
            }
    )
}
