package com.growthday.growthday.views
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImagePainter
import coil.compose.rememberAsyncImagePainter
import coil.request.ImageRequest

@Composable
fun Avatar(
    name: String,
    imageUrl: String? = null,
    size: Dp = 100.dp,
    foreground: Color = Color.White,
    background: Color = Color.Gray,
    showBorder: Boolean = true
) {
    val borderSize = if (showBorder) 2.dp else 0.dp
    val paddingSize = if (showBorder) 4.dp else 0.dp

    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .size(size + paddingSize * 2)
            .border(borderSize, MaterialTheme.colorScheme.secondary , CircleShape)

    ) {
        Box(
            modifier = Modifier
                .size(size)
                .clip(CircleShape)
                .background(background)
                .clip(CircleShape)
        ) {
            if (imageUrl != null) {
                val painter = rememberAsyncImagePainter(
                    model = ImageRequest.Builder(LocalContext.current)
                        .data(imageUrl)
                        .crossfade(true)
                        .build()
                )
                if (painter.state is AsyncImagePainter.State.Success) {
                    Image(
                        painter = painter,
                        contentDescription = null,
                        modifier = Modifier
                            .size(size)
                            .clip(CircleShape)
                    )
                } else if (painter.state is AsyncImagePainter.State.Loading) {
                    CircularProgressIndicator(
                        modifier = Modifier
                            .size(size)
                            .clip(CircleShape)
                    )
                } else {
                    Text(
                        text = getInitials(name),
                        fontSize = (size.value / 2).sp,
                        color = foreground,
                        modifier = Modifier
                            .size(size)
                            .clip(CircleShape)
                            .background(background)
                            .wrapContentSize(Alignment.Center)
                    )
                }
            } else {
                Text(
                    text = getInitials(name),
                    fontSize = (size.value / 2).sp,
                    color = foreground,
                    modifier = Modifier
                        .size(size)
                        .clip(CircleShape)
                        .background(background)
                        .wrapContentSize(Alignment.Center)
                )
            }
        }
    }
}

fun getInitials(name: String): String {
    val parts = name.split(" ")
    val firstInitial = parts.getOrNull(0)?.firstOrNull() ?: ""
    val secondInitial = parts.getOrNull(1)?.firstOrNull() ?: ""
    return "$firstInitial$secondInitial"
}

@Preview
@Composable
fun AvatarPreview() {
    Avatar(name = "John Doe", showBorder = true)
}
