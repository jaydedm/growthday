package com.growthday.views.referral

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.ElevatedCard
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.styles.DeepBlue
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import dev.jeziellago.compose.markdowntext.MarkdownText

@Composable
fun ReferralStep4() {
    ElevatedCard(
        modifier = Modifier
            .fillMaxWidth()
            .background(MaterialTheme.colorScheme.background)
            .padding(16.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(20.dp)
        ) {
            Text(
                text = stringResource(R.string.guidelines_title),
                style = typography(textVariant = TextVariant.CaptionSemiBold),
                color = MaterialTheme.colorScheme.secondary,
                textAlign = TextAlign.Start
            )

            MarkdownText(
                markdown = stringResource(R.string.guidelines_content),
                style = typography(textVariant = TextVariant.Body),
                modifier = Modifier.padding(bottom = 4.dp),
                linkColor = DeepBlue,
            )
        }
    }
}

@Preview(showBackground = true)
@Composable
fun ReferralStep4Preview() {
    ReferralStep4()
}
