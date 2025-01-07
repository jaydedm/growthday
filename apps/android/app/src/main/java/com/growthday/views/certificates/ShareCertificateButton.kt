package com.growthday.views.certificates

import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import com.amplifyframework.datastore.generated.model.CourseCertificate
import com.growthday.R
import com.growthday.extensions.share
import com.growthday.views.LocalBottomSheetModelProvider
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonType

@Composable
fun ShareCertificateButton(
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
