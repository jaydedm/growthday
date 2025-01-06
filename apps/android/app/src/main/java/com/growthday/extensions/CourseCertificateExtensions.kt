package com.growthday.extensions

import android.content.Context
import android.content.Intent
import android.graphics.drawable.BitmapDrawable
import android.net.Uri
import android.util.Log
import coil.imageLoader
import coil.request.ImageRequest
import com.amplifyframework.datastore.generated.model.CourseCertificate
import com.growthday.utils.saveImage
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.IOException

suspend fun CourseCertificate.download(context: Context): Uri? {
    return try {
        val request = ImageRequest.Builder(context)
            .data(image.url)
            .build()

        val bitmap = withContext(Dispatchers.IO) {
            val result = context.imageLoader.execute(request)
            (result.drawable as? BitmapDrawable)?.bitmap
        } ?: throw IOException("Failed to load image")
        saveImage(
            context,
            bitmap,
            "GrowthDay_Certificate_${System.currentTimeMillis()}"
        )
    } catch (e: Exception) {
        Log.e("CourseCertificate", "Error downloading certificate", e)
        null
    }
}

fun CourseCertificate.share(context: Context) {
    val shareUrl = "https://app.growthday.com/learn/courses/$entityId"
    val intent = Intent().apply {
        action = Intent.ACTION_SEND
        putExtra(Intent.EXTRA_TEXT, shareUrl)
        putExtra(Intent.EXTRA_STREAM, image.url)
        type = "text/plain"
    }
    val shareIntent = Intent.createChooser(intent, null)
    context.startActivity(shareIntent)
}
