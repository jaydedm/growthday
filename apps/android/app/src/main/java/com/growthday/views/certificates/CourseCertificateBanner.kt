package com.growthday.views.certificates

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.CourseCertificate
import com.growthday.R
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.toFoundationDate
import com.growthday.views.LocalBottomSheetModelProvider
import java.text.SimpleDateFormat
import java.util.Locale

@Composable
fun CourseCertificateBanner(
    certificate: CourseCertificate
) {
    val bottomSheetViewModel = LocalBottomSheetModelProvider.current
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
        modifier = Modifier
            .fillMaxWidth()
            .background(color = MaterialTheme.colorScheme.surfaceContainerLow)
            .padding(horizontal = 16.dp, vertical = 12.dp)
            .clickable {
                bottomSheetViewModel.show {
                    CertificateSheetContent(certificate)
                }
            }
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
        ) {
            AwardIcon()
            Spacer(modifier = Modifier.padding(horizontal = 8.dp))
            TextContent(certificate)
        }
        Icon(
            imageVector = Icons.Default.ChevronRight,
            contentDescription = "Chevron Icon",
        )
    }
}

@Composable
private fun TextContent(certificate: CourseCertificate) {
    Column {
        val formatter = SimpleDateFormat("MMM d, yyyy", Locale.getDefault())
        val completionDate = certificate.createdAt.toFoundationDate()
        Text("Certificate of Completion")
        Text(
            text = formatter.format(completionDate),
            style = typography(TextVariant.Caption)
        )
    }
}

@Composable
private fun AwardIcon() {
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .background(
                color = MaterialTheme.colorScheme.background,
                shape = RoundedCornerShape(8.dp)
            )
    ) {
        Icon(
            painter = painterResource(id = R.drawable.ic_award),
            contentDescription = "Award Icon",
            tint = MaterialTheme.colorScheme.onBackground,
            modifier = Modifier.padding(10.dp)
        )
    }
}
