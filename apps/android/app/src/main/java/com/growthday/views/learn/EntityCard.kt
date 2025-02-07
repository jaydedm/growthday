package com.growthday.views.learn

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import coil.compose.SubcomposeAsyncImage
import coil.compose.SubcomposeAsyncImageContent
import kotlinx.coroutines.launch

@Composable
fun EntityCard(
    handleClick: suspend () -> Unit,
    imageUrl: String?,
    contentDescription: String,
    title: String? = null,
) {
    val scope = rememberCoroutineScope()

    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier.clickable {
            scope.launch { handleClick() }
        }
    ) {
        imageUrl?.let {
            SubcomposeAsyncImage(
                model = imageUrl,
                contentDescription = contentDescription,
                modifier = Modifier
                    .height(180.dp)
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp)),
                error = {
                    FallbackCard(title = title.orEmpty())
                },
                success = {
                    SubcomposeAsyncImageContent(
                        contentScale = ContentScale.FillHeight,
                        modifier = Modifier
                            .height(180.dp)
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                    )
                }
            )
        } ?: run {
            FallbackCard(title = title.orEmpty())
        }
    }
}

@Composable
private fun FallbackCard(title: String) {
    Box(
        modifier = Modifier
            .height(180.dp)
            .width(320.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(Color.Black)
            .padding(16.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = title,
            color = Color.White,
            textAlign = TextAlign.Center
        )
    }
}
