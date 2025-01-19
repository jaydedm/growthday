package com.growthday.views.dashboard

import androidx.compose.foundation.Image
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TileMode
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.core.text.HtmlCompat
import com.growthday.styles.Neutral100_Dark
import com.growthday.styles.Neutral50_Dark
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

// TODO: Dark mode support
@Composable
    /**
     * A customizable scaffold composable for dashboard cards that provides a consistent layout structure.
     *
     * The scaffold includes a surface with elevation, optional background image, header with title/subtitle,
     * optional header icon, center content, and footer content. It handles click events and maintains
     * consistent spacing and alignment.
     *
     * @param onClick Callback to be invoked when the card is clicked
     * @param titleResId Resource ID for the card's title text
     * @param backgroundColor Background color of the card (if imageResID is provided, this color is ignored)
     * @param subtitleResId Optional resource ID for subtitle text
     * @param imageResId Optional resource ID for background image
     * @param modifier Modifier to be applied to the card surface
     * @param footerContent Optional composable to be displayed at the bottom of the card
     * @param headerIcon Optional composable to be displayed in the header's top right corner
     * @param centerContent Optional composable to be displayed in the card's center
     */
fun DashboardCardScaffold(
    onClick: () -> Unit,
    titleResId: Int,
    backgroundColor: Color = MaterialTheme.colorScheme.surface,
    titleColor: Color = MaterialTheme.colorScheme.onSurface,
    subtitleColor: Color = MaterialTheme.colorScheme.onSurfaceVariant,
    subtitleResId: Int? = null,
    imageResId: Int? = null,
    modifyToDarkMode: Boolean = false,
    modifier: Modifier = Modifier,
    footerContent: (@Composable () -> Unit)? = null,
    headerIcon: (@Composable () -> Unit)? = null,
    centerContent: (@Composable () -> Unit)? = null,
) {
    val density = LocalDensity.current
    val focusManager = LocalFocusManager.current

    val gradientColors = if (modifyToDarkMode) {
        Brush.horizontalGradient(
            colors = listOf(Neutral100_Dark, Neutral50_Dark),
            startX = 0f,
            endX = Float.POSITIVE_INFINITY,
            tileMode = TileMode.Clamp
        )
    } else {
        null
    }

    val shadowElevation = if (modifyToDarkMode) {
        0.dp
    } else {
        2.dp
    }

    val bgColor = if (modifyToDarkMode) {
        Color.Transparent
    } else {
        backgroundColor
    }

    val cornerRadius = with(density) { 12.dp.toPx() }

    Surface(
        shadowElevation = shadowElevation,
        color = bgColor,
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = 115.dp)
            .pointerInput(Unit) {
                detectTapGestures(
                    onTap = {
                        focusManager.clearFocus()
                        onClick()
                    }
                )
            }
            .then(
                gradientColors?.let {
                    Modifier.drawWithCache {
                        onDrawBehind {
                            drawRoundRect(
                                brush = it,
                                cornerRadius = CornerRadius(cornerRadius, cornerRadius)
                            )
                        }
                    }
                } ?: Modifier
            ),
        shape = RoundedCornerShape(12.dp),
    ) {
        Box(
            contentAlignment = Alignment.Center
        ) {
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
                    .align(Alignment.TopStart)
                    .fillMaxWidth()
                    .padding(16.dp)
            ) {
                Column(
                    modifier = Modifier.weight(1f)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        HeaderText(
                            titleResId = titleResId,
                            subtitleResId = subtitleResId,
                            titleColor = titleColor,
                            subtitleColor = subtitleColor
                        )

                        headerIcon?.let {
                            it()
                        }
                    }

                    centerContent?.let {
                        it()
                    }
                }
            }

            footerContent?.let {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .align(Alignment.BottomStart)
                        .padding(16.dp)
                ) {
                    it()
                }
            }
        }
    }
}

@Composable
private fun HeaderText(
    titleResId: Int,
    subtitleResId: Int? = null,
    titleColor: Color,
    subtitleColor: Color
) {
    Column {
        Text(
            text = stringResource(titleResId),
            style = typography(TextVariant.Heading5).copy(fontWeight = FontWeight.ExtraBold),
            fontWeight = FontWeight.Bold,
            color = titleColor
        )

        subtitleResId?.let {
            Text(
                text = HtmlCompat.fromHtml(
                    stringResource(subtitleResId),
                    HtmlCompat.FROM_HTML_MODE_COMPACT
                ).toString(),
                style = typography(TextVariant.Caption),
                color = subtitleColor
            )
        }
    }
}
