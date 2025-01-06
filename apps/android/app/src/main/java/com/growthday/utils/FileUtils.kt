package com.growthday.utils

import android.app.DownloadManager
import android.content.Context
import android.net.Uri
import android.os.Environment
import android.widget.Toast
import com.growthday.R

object FileUtils {
    fun getFileNameFromUrl(url: String): String {
        return url.split("/").lastOrNull()?.split("?")?.firstOrNull() ?: "Unknown"
    }

    fun downloadFile(context: Context, url: String) {
        try {
            val uri = Uri.parse(url)
            val request = DownloadManager.Request(uri).apply {
                setTitle(getFileNameFromUrl(url))
                setDescription(context.getString(R.string.downloading_file))
                setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, getFileNameFromUrl(url))
            }
            val downloadManager = context.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
            downloadManager.enqueue(request)
        } catch (e: Exception) {
            Toast.makeText(
                context,
                context.getString(R.string.failed_to_download_file),
                Toast.LENGTH_SHORT
            ).show()
        }
    }
}
