package com.growthday.views

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.amplifyframework.datastore.generated.model.CdnImage

@Composable
fun CommentImageComponent(
    size: Int,
    image: CdnImage,
    showDeleteIcon: Boolean,
    onDelete: ((CdnImage) -> Unit)? = null,
) {
    var isLoading by remember { mutableStateOf(true) }
    val aspectRatio = (image.width ?: 1).toFloat() / (image.height ?: 1)
    val itemHeight = (size / aspectRatio).dp

    Box {
        AsyncImage(
            model = image.url,
            contentDescription = null,
            modifier = Modifier
                .clip(RoundedCornerShape(8.dp))
                .size(size.dp, itemHeight),
            contentScale = ContentScale.Crop,
            onLoading = {
                isLoading = true
            },
            onSuccess = {
                isLoading = false
            },
            onError = {
                isLoading = false
            }
        )

        if (isLoading) {
            CircularProgressIndicator(
                modifier = Modifier.align(Alignment.Center)
            )
        }

        if (showDeleteIcon) {
            Icon(
                imageVector = Icons.Default.Close,
                contentDescription = null,
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .clickable {
                        onDelete?.invoke(image)
                    }
                    .clip(CircleShape)
                    .background(Color.Gray)
                    .padding(4.dp)
                    .size(16.dp),
                tint = Color.Black
            )
        }
    }
}
