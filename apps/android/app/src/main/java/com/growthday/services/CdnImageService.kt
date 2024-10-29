package com.growthday.services

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.util.Log
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.ByteArrayOutputStream
import java.net.HttpURLConnection
import java.net.URL

class CdnImageService(private val context: Context) {

    suspend fun uploadImage(uri: Uri, uploadUrl: String, method: String = "PUT"): Boolean {
        val bitmap = getBitmapFromUri(uri) ?: return false
        val resizedBitmap = resizeImage(bitmap, maxDimension = 1024f) // Adjust max dimension as needed
        val imageData = bitmapToByteArray(resizedBitmap) ?: return false

        return withContext(Dispatchers.IO) {
            try {
                val url = URL(uploadUrl)
                val connection = (url.openConnection() as HttpURLConnection).apply {
                    requestMethod = method
                    doOutput = true
                    setRequestProperty("Content-Type", "image/jpeg")
                }

                connection.outputStream.use { it.write(imageData) }

                val responseCode = connection.responseCode
                connection.disconnect()

                if (responseCode == HttpURLConnection.HTTP_OK) {
                    Log.i(TAG, "Upload succeeded with response code: $responseCode")
                    true
                } else {
                    Log.e(TAG, "Upload failed with response code: $responseCode")
                    false
                }
            } catch (e: Exception) {
                Log.e(TAG, "Upload failed: ${e.localizedMessage}")
                false
            }
        }
    }

    private fun getBitmapFromUri(uri: Uri): Bitmap? {
        return try {
            context.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it) }
        } catch (e: Exception) {
            Log.e(TAG, "Error decoding Bitmap from Uri", e)
            null
        }
    }

    fun resizeImage(image: Bitmap, maxDimension: Float): Bitmap {
        val width = image.width
        val height = image.height
        val aspectRatio = width.toFloat() / height.toFloat()
        val newWidth: Int
        val newHeight: Int

        if (aspectRatio > 1) {
            newWidth = maxDimension.toInt()
            newHeight = (maxDimension / aspectRatio).toInt()
        } else {
            newWidth = (maxDimension * aspectRatio).toInt()
            newHeight = maxDimension.toInt()
        }

        return Bitmap.createScaledBitmap(image, newWidth, newHeight, true)
    }

    private fun bitmapToByteArray(bitmap: Bitmap): ByteArray? {
        return try {
            ByteArrayOutputStream().apply {
                bitmap.compress(Bitmap.CompressFormat.JPEG, 70, this)
            }.toByteArray()
        } catch (e: Exception) {
            Log.e(TAG, "Failed to convert Bitmap to ByteArray", e)
            null
        }
    }

    companion object {
        private const val TAG = "CdnImageService"
    }
}
