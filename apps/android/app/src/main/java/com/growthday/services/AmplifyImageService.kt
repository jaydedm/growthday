package com.growthday.services

import android.content.Context
import android.net.Uri
import android.util.Log
import com.amplifyframework.kotlin.core.Amplify
import com.amplifyframework.storage.StorageAccessLevel
import com.amplifyframework.storage.StorageException
import com.amplifyframework.storage.StoragePath
import com.amplifyframework.storage.result.StorageGetUrlResult
import com.amplifyframework.storage.result.StorageUploadFileResult
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.FlowPreview
import kotlinx.coroutines.withContext
import java.io.File
import java.util.UUID

class AmplifyImageService(private val context: Context) {

    suspend fun upload(images: List<Uri>, featureName: String, accessLevel: StorageAccessLevel): List<String>? {
        val uploadedURLs = mutableListOf<String>()
        val now = System.currentTimeMillis() / 1000

        for (uri in images) {
            val result = uploadSingleImage(uri, featureName, accessLevel, now)
            result?.let { uploadedURLs.add(it) }
        }

        return if (uploadedURLs.isNotEmpty()) uploadedURLs else null
    }

    private suspend fun uploadSingleImage(uri: Uri, featureName: String, accessLevel: StorageAccessLevel, timestamp: Long): String? {
        val file = getFileFromUri(uri) ?: return null
        val fileName = "${UUID.randomUUID()}.jpg"
        val path = StoragePath.fromIdentityId { identityId ->
            "${accessLevel.toString().lowercase()}/$identityId/$featureName/$timestamp-$fileName"
        }

        return try {
            uploadFile(path, file)
        } catch (error: Exception) {
            Log.e(TAG, "Failed to upload image: $error")
            null
        }
    }

    @OptIn(ExperimentalCoroutinesApi::class, FlowPreview::class)
    private suspend fun uploadFile(path: StoragePath, file: File): String? {
        return withContext(Dispatchers.IO) {
            try {
                val upload = Amplify.Storage.uploadFile(path, file)
                val result: StorageUploadFileResult = upload.result()
                result.path
            } catch (error: StorageException) {
                Log.e(TAG, "Upload failed", error)
                null
            }
        }
    }

    suspend fun download(path: String): String? {
        return withContext(Dispatchers.IO) {
            try {
                val result: StorageGetUrlResult = Amplify.Storage.getUrl(StoragePath.fromString(path))
                val url = result.url.toString()
                Log.i(TAG, "Successfully generated: $url")
                url
            } catch (error: Exception) {
                Log.e(TAG, "URL generation failure", error)
                null
            }
        }
    }

    suspend fun remove(path: String) {
        withContext(Dispatchers.IO) {
            try {
                val result = Amplify.Storage.remove(StoragePath.fromString(path))
                Log.i(TAG, "Successfully removed: ${result.path}")
            } catch (error: Exception) {
                Log.e(TAG, "Remove failed", error)
            }
        }
    }

    fun getFileFromUri(uri: Uri): File? {
        return try {
            val inputStream = context.contentResolver.openInputStream(uri) ?: return null
            val file = File(context.cacheDir, UUID.randomUUID().toString())
            inputStream.use { input ->
                file.outputStream().use { output ->
                    input.copyTo(output)
                }
            }
            file
        } catch (e: Exception) {
            Log.e(TAG, "Error creating file from URI", e)
            null
        }
    }

    companion object {
        private const val TAG = "AmplifyImageService"
    }
}
