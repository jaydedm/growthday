package com.growthday.utils

import android.content.Intent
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
import com.amplifyframework.storage.StorageAccessLevel
import com.growthday.models.ImageInput
import com.growthday.models.state.EditSettingsBottomSheetType
import com.growthday.services.AmplifyImageService
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.io.File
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
    val imageService = remember { AmplifyImageService(context) }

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
                val file = imageService.getFileFromUri(selectedUri!!)
                file?.let {
                    val uploadUrls = imageService.upload(
                        images = listOf(selectedUri!!),
                        featureName = "user-profile",
                        accessLevel = StorageAccessLevel.PROTECTED
                    )
                    uploadUrls?.firstOrNull()?.let { url ->
                        val inputStream = context.contentResolver.openInputStream(selectedUri!!)
                        val options = BitmapFactory.Options().apply {
                            inJustDecodeBounds = true
                        }
                        BitmapFactory.decodeStream(inputStream, null, options)
                        val imageInput = ImageInput(
                            height = options.outHeight,
                            width = options.outWidth,
                            url = url
                        )
                        onUpload(imageInput)
                    }
                }
            }
        }
    }
}
