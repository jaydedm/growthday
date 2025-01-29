package com.growthday.utils

import android.net.Uri
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import com.growthday.services.DataDogService
import kotlinx.coroutines.flow.StateFlow

@Composable
    /***
     * Composable that handles deeplinks
     * @param deepLinkFlow The StateFlow of deeplinks to observe
     * @param handle Callback to handle the deeplink uri
     * @param excludedPaths List of deeplink paths to exclude from handling
     */
fun DeepLinkHandler(
    deepLinkFlow: StateFlow<Uri?>,
    handle: (String) -> Unit,
    excludedPaths: List<String> = emptyList()
) {
    val uri by deepLinkFlow.collectAsState()
    uri?.path?.let {
        if (!excludedPaths.contains(it)) {
            try {
                handle(it)
            } catch (e: Exception) {
                DataDogService.logException(
                    message = "Error handling deeplink",
                    throwable = e
                )
            }
        }
    }
}
