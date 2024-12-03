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
import androidx.compose.material.icons.filled.Error
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import coil.compose.AsyncImage
import coil.compose.AsyncImagePainter
import com.growthday.R
import com.growthday.models.ImageInput
import com.growthday.services.AmplifyImageService
import kotlinx.coroutines.launch


@Composable
fun ImageViewer(
    imageInput: ImageInput,
    height: Dp,
    width: Dp,
    enableFullScreen: Boolean = false,
    showDeleteIcon: Boolean = false,
    onDelete: ((ImageInput) -> Unit)? = null,
) {
    val context = LocalContext.current
    val coroutineScope = rememberCoroutineScope()
    val imageService = remember { AmplifyImageService(context) }

    var isFullScreen by remember { mutableStateOf(false) }
    var imageUrl by remember { mutableStateOf<String?>(null) }
    var isLoading by remember { mutableStateOf(true) }
    var hasError by remember { mutableStateOf(false) }

    LaunchedEffect(imageInput.url) {
        imageUrl = imageService.download(imageInput.url)
    }

    Box(modifier = Modifier.size(width, height)) {
        if (imageUrl != null && !hasError) {
            AsyncImage(
                model = imageUrl,
                contentDescription = null,
                modifier = Modifier
                    .size(width, height)
                    .clip(RoundedCornerShape(8.dp))
                    .clickable { if (enableFullScreen) isFullScreen = true },
                contentScale = ContentScale.Crop,
                onState = { state ->
                    isLoading = state is AsyncImagePainter.State.Loading
                    hasError = state is AsyncImagePainter.State.Error
                }
            )
        }

        if (isLoading) {
            CircularProgressIndicator(
                modifier = Modifier.align(Alignment.Center)
            )
        }

        if (hasError) {
            Box(
                modifier = Modifier
                    .size(width, height)
                    .clip(RoundedCornerShape(8.dp))
                    .background(Color.Gray),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Default.Error,
                    contentDescription = "error",
                    tint = Color.Red,
                    modifier = Modifier.size(24.dp)
                )
            }
        }

        if (isFullScreen) {
            Dialog(onDismissRequest = { isFullScreen = false }) {
                FullScreenImageViewer(
                    imageInput = imageInput,
                    imageUrl = imageUrl,
                    onDismiss = { isFullScreen = false },
                    onDelete = onDelete
                )
            }
        }

        if (showDeleteIcon && !isLoading) {
            Icon(
                imageVector = Icons.Default.Close,
                contentDescription = stringResource(R.string.delete),
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .clip(CircleShape)
                    .background(Color.White)
                    .clickable {
                        onDelete?.invoke(imageInput)
                        coroutineScope.launch {
                            imageService.remove(imageInput.url)
                        }
                    }
                    .padding(4.dp)
                    .size(16.dp),
                tint = Color.Black
            )
        }
    }
}

