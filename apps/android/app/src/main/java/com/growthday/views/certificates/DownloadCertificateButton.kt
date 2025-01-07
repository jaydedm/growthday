package com.growthday.views.certificates

import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Download
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.CourseCertificate
import com.google.accompanist.permissions.ExperimentalPermissionsApi
import com.growthday.R
import com.growthday.extensions.download
import com.growthday.models.SnackbarAction
import com.growthday.models.SnackbarManager
import com.growthday.views.LocalBottomSheetModelProvider
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonType
import kotlinx.coroutines.launch

@OptIn(ExperimentalPermissionsApi::class)
@Composable
fun DownloadCertificateButton(
    certificate: CourseCertificate,
    areActionsEnabled: Boolean = false
) {
    val scope = rememberCoroutineScope()
    val bottomSheetViewModel = LocalBottomSheetModelProvider.current
    val context = LocalContext.current

    fun showDownloadResult(uri: Uri?) {
        if (uri != null) {
            SnackbarManager.show(
                context.getString(R.string.certificate_downloaded),
                action = SnackbarAction(
                    context.getString(R.string.view)
                ) {
                    val intent = Intent().apply {
                        action = Intent.ACTION_VIEW
                        setDataAndType(uri, "image/*")
                        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    }
                    try {
                        context.startActivity(intent)
                    } catch (e: ActivityNotFoundException) {
                        SnackbarManager.show(context.getString(R.string.no_image_viewer_app))
                    }
                }
            )
        } else {
            SnackbarManager.show(context.getString(R.string.something_went_wrong))
        }
    }

    Button(
        modifier = Modifier.fillMaxWidth(),
        enabled = areActionsEnabled,
        colors = ButtonDefaults.outlinedButtonColors(
            containerColor = MaterialTheme.colorScheme.background,
            contentColor = MaterialTheme.colorScheme.primary
        ),
        type = ButtonType.Secondary,
        onClick = {
            scope.launch {
                showDownloadResult(certificate.download(context))
                bottomSheetViewModel.hide()
            }
        }
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            Text(stringResource(R.string.download))
            Icon(
                imageVector = Icons.Default.Download,
                contentDescription = null,
                Modifier.size(20.dp)
            )
        }
    }
}
