package com.growthday.utils

import android.net.Uri
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.navigation.NavHostController
import com.growthday.services.DataDogService
import kotlinx.coroutines.flow.StateFlow

/***
 * Composable that handles deeplinks
 * @param deepLinkFlow The StateFlow of deeplinks to observe
 */
@Composable
fun DeepLinkHandler(
    deepLinkFlow: StateFlow<Uri?>,
    navController: NavHostController,
    clearBranchEvent: () -> Unit = {}
) {
    val uri by deepLinkFlow.collectAsState()
    uri?.let {
        try {
            navController.navigate(it)
            clearBranchEvent()
        } catch (e: Exception) {
            DataDogService.logException(
                message = "Error handling deeplink",
                throwable = e
            )
        }
    }
}
