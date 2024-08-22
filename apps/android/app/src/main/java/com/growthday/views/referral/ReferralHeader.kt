package com.growthday.views.referral

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.material3.ElevatedCard
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun ReferralHeader() {
    ElevatedCard(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(MaterialTheme.colorScheme.background)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            Image(
                painter = painterResource(id = R.drawable.referral_header),
                contentDescription = null,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(120.dp),
                contentScale = androidx.compose.ui.layout.ContentScale.Fit
            )

            Text(
                text = stringResource(R.string.referral_program_title),
                style = typography(textVariant = TextVariant.SubHeading1),
                color = MaterialTheme.colorScheme.secondary,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth()
            )

            Text(
                text = stringResource(R.string.share_growthday_with_friend),
                style = typography(textVariant = TextVariant.Heading3),
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth()
            )

            Text(
                text = stringResource(R.string.earn_commissions_description),
                style = typography(textVariant = TextVariant.Body),
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth()
            )

            CommissionInfoSection(
                title = stringResource(R.string.earn_25_percent_recurring_commission),
                items = listOf(
                    stringResource(R.string.growthday_pro_monthly),
                    stringResource(R.string.growthday_mastery_monthly)
                )
            )

            CommissionInfoSection(
                title = stringResource(R.string.earn_25_percent_first_order_commission),
                items = listOf(
                    stringResource(R.string.growthday_pro_annual),
                    stringResource(R.string.growthday_mastery_annual)
                )
            )
        }
    }
}

@Composable
fun CommissionInfoSection(title: String, items: List<String>) {
    Column(modifier = Modifier.fillMaxWidth()) {
        Text(
            text = title,
            style = typography(textVariant = TextVariant.Body),
            modifier = Modifier.padding(bottom = 4.dp)
        )
        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            items.forEach { item ->
                BulletText(text = item)
            }
        }
    }
}

@Composable
fun BulletText(text: String) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Text(
            text = "•",
            style = typography(textVariant = TextVariant.Body)
        )
        Spacer(modifier = Modifier.width(8.dp))
        Text(
            text = text,
            style = typography(textVariant = TextVariant.Body),
        )
    }
}

@Preview(showBackground = true)
@Composable
fun ReferralHeaderPreview() {
    ReferralHeader()
}
