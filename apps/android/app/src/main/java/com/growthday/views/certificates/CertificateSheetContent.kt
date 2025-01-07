package com.growthday.views.certificates

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.CourseCertificate
import com.growthday.R
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.toFoundationDate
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
