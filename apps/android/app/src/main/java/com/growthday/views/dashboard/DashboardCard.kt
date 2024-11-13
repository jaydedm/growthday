package com.growthday.views.dashboard

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

// TODO: Dark mode support
@Composable
fun DashboardCard(
    onClick: () -> Unit,
    titleResId: Int,
    subtitleResId: Int,
    backgroundColor: Color = MaterialTheme.colorScheme.surface,
    imageResId: Int? = null,
    modifier: Modifier = Modifier,
    additionalContent: @Composable () -> Unit = {}
) {
    Surface(
        shadowElevation = 2.dp,
        color = backgroundColor,
        modifier = modifier
            .fillMaxWidth()
            .heightIn(
                min = 115.dp,
                max = 300.dp
            ),
        shape = RoundedCornerShape(12.dp),
        onClick = { onClick() },
    ) {
        Box {
            imageResId?.let {
                Image(
                    painter = painterResource(id = it),
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.matchParentSize()
                )
            }

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp)
            ) {
                Column(
                    modifier = Modifier
                        .weight(1f)
                ) {
                    Text(
                        text = stringResource(titleResId),
                        style = typography(TextVariant.Heading6).copy(fontWeight = FontWeight.ExtraBold),
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface
                    )

                    Text(
                        text = stringResource(subtitleResId),
                        style = typography(TextVariant.Caption),
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )

                    additionalContent()
                }
            }
        }
    }
}
