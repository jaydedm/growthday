package com.growthday.views.player

import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.BrokenImage
import androidx.compose.material.icons.filled.Download
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import coil.compose.SubcomposeAsyncImage
import coil.compose.SubcomposeAsyncImageContent
import coil.request.ImageRequest
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.CourseCertificate
import com.google.accompanist.permissions.ExperimentalPermissionsApi
import com.growthday.R
import com.growthday.extensions.download
import com.growthday.extensions.share
import com.growthday.models.SnackbarAction
import com.growthday.models.SnackbarManager
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.toFoundationDate
import com.growthday.views.LocalBottomSheetModelProvider
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonType
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Locale

@Composable
fun CertificateSheetContent(certificate: CourseCertificate) {
    var areActionsEnabled by remember { mutableStateOf(false) }
    Column(
        verticalArrangement = Arrangement.spacedBy(4.dp),
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp)
    ) {
        BottomSheetTitle()
        BottomSheetSubtitle(certificate.createdAt)
        Spacer(modifier = Modifier.padding(vertical = 6.dp))
        CertificateImage(
            url = certificate.image.url,
            enableActions = { areActionsEnabled = true }
        )
        Spacer(modifier = Modifier.padding(vertical = 6.dp))
        DownloadCertificateButton(certificate, areActionsEnabled)
        Spacer(modifier = Modifier.padding(vertical = 2.dp))
        ShareCertificateButton(certificate, areActionsEnabled)
    }
}

@Composable
private fun BottomSheetTitle() {
    Text(
        text = stringResource(R.string.certificate_of_completion),
        style = typography(TextVariant.Heading3),
    )
}

@Composable
private fun BottomSheetSubtitle(completeTime: Temporal.DateTime) {
    val dateFormatter = SimpleDateFormat("MMMM d, yyyy", Locale.getDefault())
    val completeDate = completeTime.toFoundationDate()
    val dateString = dateFormatter.format(completeDate)
    Text(
        text = stringResource(R.string.you_completed_this_course_on, dateString),
        style = typography(TextVariant.Body),
    )
}

@Composable
private fun CertificateImage(
    url: String,
    enableActions: () -> Unit = {}
) {
    val retries = remember { mutableIntStateOf(0) }

    @Composable
    fun loading(retry: Boolean = false) {
        Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
            LaunchedEffect(retry) {
                if (retry) {
                    delay(3000)
                    retries.intValue++
                }
            }
            CircularProgressIndicator()
        }
    }

    @Composable
    fun error() {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
            modifier = Modifier.fillMaxWidth()
        ) {
            Icon(
                imageVector = Icons.Default.BrokenImage,
                contentDescription = null,
                modifier = Modifier.size(64.dp)
            )
            Text(stringResource(R.string.something_went_wrong))
        }
    }

    val imageRequest = ImageRequest.Builder(LocalContext.current)
        .data(url)
        .setParameter(
            "retry_hash",
            retries.intValue,
            memoryCacheKey = null
        )
        .build()

    SubcomposeAsyncImage(
        model = imageRequest,
        loading = { loading() },
        error = {
            println(it.result.request)
            println(it.result.throwable)
            if (retries.intValue < 3) {
                loading(retry = true)
            } else {
                error()
            }
        },
        success = {
            enableActions()
            SubcomposeAsyncImageContent(
                modifier = Modifier
                    .clip(RoundedCornerShape(8.dp)),
            )
        },
        contentDescription = null
    )
}

@OptIn(ExperimentalPermissionsApi::class)
@Composable
private fun DownloadCertificateButton(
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
        colors = ButtonDefaults.buttonColors(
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

@Composable
private fun ShareCertificateButton(
    certificate: CourseCertificate,
    areActionsEnabled: Boolean = false
) {
    val context = LocalContext.current
    val bottomSheetViewModel = LocalBottomSheetModelProvider.current
    Button(
        modifier = Modifier.fillMaxWidth(),
        enabled = areActionsEnabled,
        type = ButtonType.Primary,
        onClick = {
            bottomSheetViewModel.hide()
            certificate.share(context)
        }
    ) {
        Text(stringResource(R.string.share_certificate))
    }
}
