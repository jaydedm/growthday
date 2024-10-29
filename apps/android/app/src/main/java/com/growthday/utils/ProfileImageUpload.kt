package com.growthday.utils

import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.provider.MediaStore
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import androidx.core.content.FileProvider
import com.growthday.models.ImageInput
import com.growthday.models.state.EditSettingsBottomSheetType
import com.growthday.services.CdnImageService
import com.growthday.services.api.requests.createCdnImage
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.io.File
import java.io.FileOutputStream
import java.util.UUID

@Composable
fun ProfileImageUpload(
    sheetType: EditSettingsBottomSheetType,
    onUpload: (ImageInput) -> Unit,
    onLoading: () -> Unit,
    onCancel: () -> Unit,
) {
    val context = LocalContext.current
    val coroutineScope = rememberCoroutineScope()
    val cdnImageService = remember { CdnImageService(context) }

    var selectedUri by remember { mutableStateOf<Uri?>(null) }
    var photoUri by remember { mutableStateOf<Uri?>(null) }

    val chooserLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult(),
        onResult = { result ->
            if (result.resultCode == android.app.Activity.RESULT_OK) {
                result.data?.data?.let { uri ->
                    selectedUri = uri
                } ?: run {
                    selectedUri = photoUri
                }
            } else {
                onCancel()
            }
        }
    )

    LaunchedEffect(Unit) {
        val photoFile = File(context.cacheDir, "image-${UUID.randomUUID()}.jpg")
        photoUri = FileProvider.getUriForFile(
            context,
            "${context.packageName}.provider",
            photoFile
        )

        val takePictureIntent = Intent(MediaStore.ACTION_IMAGE_CAPTURE).apply {
            putExtra(MediaStore.EXTRA_OUTPUT, photoUri)
        }

        val pickPhotoIntent = Intent(Intent.ACTION_PICK).apply {
            type = "image/*"
        }

        val chooserIntent = Intent.createChooser(
            pickPhotoIntent,
            if (sheetType == EditSettingsBottomSheetType.AVATAR) {
                "Profile Photo"
            } else {
                "Background Photo"
            }
        ).apply {
            putExtra(Intent.EXTRA_INITIAL_INTENTS, arrayOf(takePictureIntent))
        }

        chooserLauncher.launch(chooserIntent)
    }

    LaunchedEffect(selectedUri) {
        if (selectedUri != null) {
            onLoading()
            coroutineScope.launch(Dispatchers.IO) {
                val inputStream = context.contentResolver.openInputStream(selectedUri!!)
                val originalBitmap = BitmapFactory.decodeStream(inputStream)
                inputStream?.close()

                originalBitmap?.let {
                    val resizedBitmap = cdnImageService.resizeImage(it, maxDimension = 720f)
                    val tempFile =
                        File(context.cacheDir, "resized_${System.currentTimeMillis()}.jpg")
                    FileOutputStream(tempFile).use { out ->
                        resizedBitmap.compress(Bitmap.CompressFormat.JPEG, 70, out)
                    }

                    val filename = "${UUID.randomUUID()}.jpeg"
                    val partitionId = "user-profile-${System.currentTimeMillis() / 1000}"
                    val createCdnImageResponse = createCdnImage(filename, partitionId)

                    if (createCdnImageResponse != null) {
                        val uploadUrl = createCdnImageResponse.uploadUrl
                        val cdnUrl = createCdnImageResponse.cdnUrl

                        val uploadSuccess =
                            cdnImageService.uploadImage(Uri.fromFile(tempFile), uploadUrl)

                        if (uploadSuccess) {
                            val options =
                                BitmapFactory.Options().apply { inJustDecodeBounds = true }
                            BitmapFactory.decodeFile(tempFile.path, options)

                            val imageInput = ImageInput(
                                height = options.outHeight,
                                width = options.outWidth,
                                url = cdnUrl,
                                cdnId = createCdnImageResponse.id
                            )
                            onUpload(imageInput)
                        }
                    }
                }
            }
        }
    }
}
