package com.growthday.services

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.util.Base64
import com.growthday.BuildConfig
import com.statsig.androidsdk.Statsig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.FormBody
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.Response
import java.io.ByteArrayOutputStream
import java.io.InputStream
class UserBackService(private val context: Context) {
    companion object {
        private const val CONTENT_TYPE_HEADER = "application/x-www-form-urlencoded"
    }

    private val client = OkHttpClient()

    suspend fun submitFeedback(
        subject: String,
        description: String,
        type: String,
        primaryCategory: String,
        secondaryCategory: String,
        imageUri: Uri?,
        name: String,
        email: String,
        onSuccess: () -> Unit,
        onError: (Exception) -> Unit
    ) {
        val config = Statsig.getConfig("elrond")
        val userBackKey = config.getString("userBackKey", "")
        val appVersion = BuildConfig.VERSION_NAME
        val buildNumber = BuildConfig.VERSION_CODE
        val deviceName = android.os.Build.MODEL
        val osName = "Android"
        val osVersion = android.os.Build.VERSION.RELEASE
        val timezone = java.util.TimeZone.getDefault().id

        val windowBounds = context.resources.displayMetrics
        val userAgent = "${android.os.Build.MODEL}; Android ${android.os.Build.VERSION.RELEASE}"

        val encodedAttachment = imageUri?.let { encodeImageToBase64(it) } ?: ""

        val userBackObject = mutableMapOf(
            "access_token" to "${userBackKey}",
            "page" to "mobile: Android App $appVersion.$buildNumber",
            "page_title" to "$deviceName, $osName $osVersion",
            "name" to name,
            "email" to email,
            "title" to subject,
            "description" to description,
            "categories" to listOf("Mobile", type,  primaryCategory, secondaryCategory).filter { it.isNotEmpty() }.joinToString(","),
            "window_x" to windowBounds.widthPixels.toString(),
            "window_y" to windowBounds.heightPixels.toString(),
            "user_agent" to userAgent,
            "resolution_x" to windowBounds.widthPixels.toString(),
            "resolution_y" to windowBounds.heightPixels.toString(),
            "comment" to if (description.isEmpty()) subject else description,
            "action" to "feedback/new",
            "load_type" to "mobile",
            "domain" to "localhost",
            "pathname" to "/",
            "demo" to "false",
            "is_live" to "false",
            "is_auto_screenshot" to "false",
            "has_video" to "false",
            "attachment_file_name" to "image.jpg",
            "assignee" to "0",
            "window_top" to "0",
            "window_left" to "0",
            "custom_data" to timezone
        )

        if (encodedAttachment.isNotEmpty()) {
            userBackObject["attachment"] = "data:image/jpg;base64,$encodedAttachment"
        }

        val formData = buildFormData(userBackObject)
        if (formData == null) {
            onError(Exception("Failed to encode form data"))
            return
        }

        val request = Request.Builder()
            .url("https://api.userback.io/?postWidget")
            .post(formData)
            .addHeader("Content-Type", CONTENT_TYPE_HEADER)
            .addHeader("sec-ch-ua-mobile", "?0")
            .addHeader("sec-fetch-mode", "cors")
            .addHeader("sec-fetch-site", "cross-site")
            .addHeader("sec-fetch-dest", "empty")
            .build()

        withContext(Dispatchers.IO) {
            try {
                val response: Response = client.newCall(request).execute()
                if (response.isSuccessful) {
                    withContext(Dispatchers.Main) {
                        onSuccess()
                    }
                } else {
                    withContext(Dispatchers.Main) {
                        onError(Exception("API call failed with response code: ${response.code}"))
                    }
                }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) {
                    onError(e)
                }
            }
        }
    }

    private fun encodeImageToBase64(imageUri: Uri): String {
        val inputStream: InputStream? = context.contentResolver.openInputStream(imageUri)
        val bitmap = BitmapFactory.decodeStream(inputStream)
        val byteArrayOutputStream = ByteArrayOutputStream()
        bitmap.compress(Bitmap.CompressFormat.JPEG, 75, byteArrayOutputStream)
        return Base64.encodeToString(byteArrayOutputStream.toByteArray(), Base64.NO_WRAP)
    }

    private fun buildFormData(params: Map<String, String>): FormBody? {
        val formBuilder = FormBody.Builder()
        for ((key, value) in params) {
            formBuilder.add(key, value)
        }
        return formBuilder.build()
    }
}
