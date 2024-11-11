package com.growthday.views

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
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
    cornerRadius: Dp = 8.dp,
    withBorder: Color? = null,
) {
    val context = LocalContext.current
    val coroutineScope = rememberCoroutineScope()
    val imageService = remember { AmplifyImageService(context) }

    val isCDNImage = !imageInput.cdnId.isNullOrEmpty()

    var isFullScreen by remember { mutableStateOf(false) }
    var imageUrl by remember { mutableStateOf<String?>(null) }
    var isLoading by remember { mutableStateOf(true) }

    LaunchedEffect(imageInput.url, isCDNImage) {
        coroutineScope.launch {
            imageUrl = if (isCDNImage) {
                imageService.download(imageInput.url)
            } else {
                imageInput.url
            }
        }
    }

    Box {
        if (enableFullScreen) {
            AsyncImage(
                model = imageUrl,
                contentDescription = null,
                modifier = Modifier
                    .size(width, height)
                    .clip(RoundedCornerShape(cornerRadius))
                    .clickable { isFullScreen = true },
                contentScale = ContentScale.Crop
            )

            if (isFullScreen) {
                Dialog(onDismissRequest = { isFullScreen = false }) {
                    FullScreenImageViewer(
                        imageInput,
                        imageUrl,
                        onDismiss = { isFullScreen = false },
                        onDelete = onDelete
                    )
                }
            }
        } else {
            AsyncImage(
                model = imageUrl,
                contentDescription = null,
                modifier = Modifier
                    .size(width, height)
                    .clip(RoundedCornerShape(cornerRadius))
                    .then(
                        withBorder?.let {
                            Modifier.border(
                                width = 2.dp,
                                color = it,
                                shape = RoundedCornerShape(cornerRadius)
                            )
                        } ?: run {
                            Modifier
                        }
                    ),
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
        }

        if (showDeleteIcon) {
            Icon(
                imageVector = Icons.Default.Close,
                contentDescription = stringResource(R.string.delete),
                modifier = Modifier
                    .clickable {
                        coroutineScope.launch {
                            imageService.remove(imageInput.url)
                            if (onDelete != null) {
                                onDelete(imageInput)
                            }
                        }
                    }
                    .align(Alignment.TopEnd)
                    .clip(RoundedCornerShape(cornerRadius))
                    .background(Color.White)
                    .padding(2.dp)
                    .size(14.dp),
                tint = Color.Black
            )
        }

        if (imageUrl == null) {
            CircularProgressIndicator()
        }
    }
}

