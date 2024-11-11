package com.growthday.views

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.util.Log
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts.PickMultipleVisualMedia
import androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AddPhotoAlternate
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.models.ImageInput
import com.growthday.services.CdnImageService
import com.growthday.services.api.requests.createCdnImage
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.io.File
import java.io.FileOutputStream
import java.util.UUID

@Composable
fun CdnImagePicker(
    multiSelection: Boolean,
    onChange: (List<ImageInput>) -> Unit,
    maxItems: Int = 10,
    onProcessingStateChange: (Boolean) -> Unit,
) {
    val context = LocalContext.current
    val coroutineScope = rememberCoroutineScope()
    val cdnImageService = remember { CdnImageService(context) }

    var selectedUris by remember { mutableStateOf<List<Uri>>(emptyList()) }
    var isLoading by remember { mutableStateOf(false) }

    val pickMultipleMediaLauncher = rememberLauncherForActivityResult(
        contract = PickMultipleVisualMedia(maxItems),
        onResult = { uris ->
            if (uris.isNotEmpty()) {
                selectedUris = uris
            } else {
                Log.d("CdnImagePicker", "No media selected")
            }
        }
    )

    val pickMediaLauncher = rememberLauncherForActivityResult(
        contract = PickVisualMedia(),
        onResult = { uri ->
            uri?.let {
                selectedUris = listOf(it)
            } ?: Log.d("CdnImagePicker", "No media selected")
        }
    )

    Box(modifier = Modifier
        .padding(end = 8.dp)
        .clickable {
            if (multiSelection) {
                pickMultipleMediaLauncher.launch(PickVisualMediaRequest(PickVisualMedia.ImageOnly))
            } else {
                pickMediaLauncher.launch(PickVisualMediaRequest(PickVisualMedia.ImageOnly))
            }
        }
    ) {
        if (isLoading) {
            CircularProgressIndicator(modifier = Modifier.size(24.dp))
        } else {
            Icon(
                imageVector = Icons.Outlined.AddPhotoAlternate,
                contentDescription = stringResource(R.string.add_photo),
                modifier = Modifier.size(24.dp),
                tint = MaterialTheme.colorScheme.tertiary
            )
        }
    }

    LaunchedEffect(selectedUris) {
        if (selectedUris.isNotEmpty()) {
            onProcessingStateChange(true)
            isLoading = true

            val images = mutableListOf<ImageInput>()
            coroutineScope.launch(Dispatchers.IO) {
                for (uri in selectedUris) {
                    val inputStream = context.contentResolver.openInputStream(uri)
                    val originalBitmap = BitmapFactory.decodeStream(inputStream)
                    inputStream?.close()

                    originalBitmap?.let {
                        val resizedBitmap = cdnImageService.resizeImage(it, maxDimension = 720f)
                        val tempFile = File(context.cacheDir, "resized_${UUID.randomUUID()}.jpg")
                        FileOutputStream(tempFile).use { out ->
                            resizedBitmap.compress(Bitmap.CompressFormat.JPEG, 70, out)
                        }

                        val filename = "${UUID.randomUUID()}.jpeg"
                        val partitionId = "user-images-${System.currentTimeMillis() / 1000}"
                        val createCdnImageResponse = createCdnImage(filename, partitionId)

                        if (createCdnImageResponse != null) {
                            val uploadUrl = createCdnImageResponse.uploadUrl
                            val cdnUrl = createCdnImageResponse.cdnUrl

                            val uploadSuccess =
                                cdnImageService.uploadImage(Uri.fromFile(tempFile), uploadUrl)

                            if (uploadSuccess) {
                                images.add(
                                    ImageInput(
                                        height = resizedBitmap.height,
                                        width = resizedBitmap.width,
                                        url = cdnUrl,
                                        cdnId = createCdnImageResponse.id
                                    )
                                )
                            }
                        }
                    }
                }

                isLoading = false
                onProcessingStateChange(false)
                onChange(images)
            }
        }
    }
}

