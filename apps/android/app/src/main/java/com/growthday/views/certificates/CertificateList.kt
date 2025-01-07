package com.growthday.views.certificates

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material.Icon
import androidx.compose.material.Text
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.MoreHoriz
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.CourseCertificate
import com.growthday.R
import com.growthday.services.api.queries.getEntity
import com.growthday.styles.Neutral400
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.LocalBottomSheetModelProvider
import java.text.SimpleDateFormat
import java.util.Locale

fun LazyListScope.certificatesList(
    certificates: List<CourseCertificate>,
    onLoadCertificates: () -> Unit,
    actionsEnabled: Boolean
) {

    item {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier
                .padding(horizontal = 16.dp),
        ) {
            androidx.compose.material3.Text(
                text = stringResource(R.string.certificates_of_completion),
                style = typography(textVariant = TextVariant.Heading3),
            )
        }
        HorizontalDivider(
            thickness = .75.dp,
            color = Neutral400,
            modifier = Modifier.padding(top = 8.dp)
        )
    }

    itemsIndexed(certificates) { index, certificate ->
        Row(modifier = Modifier.padding(horizontal = 16.dp)) {
            CertificateListItem(
                certificate,
                actionsEnabled
            ).apply {
                if (index == certificates.size - 5) {
                    onLoadCertificates()
                }
            }
        }
        HorizontalDivider(
            thickness = .75.dp,
            color = Neutral400,
            modifier = Modifier.padding(top = 8.dp)
        )
    }
}

@Composable
private fun CertificateListItem(
    certificate: CourseCertificate,
    actionsEnabled: Boolean = false
) {
    Column {
        CertificateHeader(
            certificate,
            actionsEnabled
        )
        CertificateTitle(certificate.entityId)
        Spacer(modifier = Modifier.padding(vertical = 4.dp))
        CertificateImage(certificate.image.url)
        Spacer(modifier = Modifier.padding(vertical = 4.dp))
    }
}

@Composable
private fun CertificateHeader(
    certificate: CourseCertificate,
    actionsEnabled: Boolean = false
) {
    val dateEarned = certificate.createdAt
    val formatter = SimpleDateFormat("MMM d, yyyy", Locale.getDefault())
    val dateString = formatter.format(dateEarned.toDate())
    Row(
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier.fillMaxWidth()
    ) {
        Text(
            text = stringResource(R.string.earned_certificate_of_completion, dateString),
            style = typography(textVariant = TextVariant.BodySmall),
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        AnimatedVisibility(visible = actionsEnabled) {
            OptionsButton(certificate)
        }
    }
}

// TODO: Lambda that generates certificate images should be displaying course title, not course ID
@Composable
private fun CertificateTitle(courseId: String) {
    var courseTitle by rememberSaveable { mutableStateOf<String?>(null) }
    LaunchedEffect(Unit) {
        courseTitle = getEntity(courseId)?.title
    }

    courseTitle?.let {
        Text(
            text = it,
            style = typography(textVariant = TextVariant.Heading5),
            color = MaterialTheme.colorScheme.onBackground
        )
    }
}

@Composable
private fun OptionsButton(certificate: CourseCertificate) {
    val bottomSheetViewModel = LocalBottomSheetModelProvider.current
    IconButton(
        onClick = {
            bottomSheetViewModel.show {
                Column(
                    modifier =
                    Modifier
                        .padding(horizontal = 16.dp)
                        .padding(bottom = 30.dp)
                ) {
                    DownloadCertificateButton(
                        certificate = certificate,
                        areActionsEnabled = true
                    )
                    Spacer(modifier = Modifier.padding(vertical = 8.dp))
                    ShareCertificateButton(
                        certificate = certificate,
                        areActionsEnabled = true
                    )
                }
            }
        }
    ) {
        Icon(
            imageVector = Icons.Default.MoreHoriz,
            tint = MaterialTheme.colorScheme.onBackground,
            contentDescription = null
        )
    }
}
