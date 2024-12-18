package com.growthday.screens.onboarding

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.services.analytics.AnalyticsService
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Identifiers

@Composable
fun TrialStartedScreen(navigate: () -> Unit) {
    
    LaunchedEffect(Unit) {
        AnalyticsService.screen(Identifiers.Screens.Onboarding.trialStartedPage)
    }

    val trialSteps = listOf(
        Triple(
            stringResource(R.string.today),
            stringResource(R.string.trial_today_message),
            R.drawable.ic_lock
        ),
        Triple(
            stringResource(R.string.in_6_days),
            stringResource(R.string.trail_6_days_message),
            R.drawable.ic_bell
        ),
        Triple(
            stringResource(R.string.in_7_days),
            stringResource(R.string.trial_even_days_message),
            R.drawable.ic_star
        )
    )

    Box(modifier = Modifier.fillMaxSize()) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Top
        ) {
            Image(
                painter = painterResource(id = R.drawable.app_icon),
                contentDescription = null,
                modifier = Modifier
                    .size(72.dp)
                    .offset(y = 80.dp)
            )

            Spacer(modifier = Modifier.height(80.dp))

            Text(
                text = stringResource(R.string.trial_title),
                style = typography(TextVariant.Heading1),
                color = Color.Black,
                textAlign = TextAlign.Center,
                modifier = Modifier.padding(top = 16.dp)
            )
            Text(
                text = stringResource(R.string.trial_message),
                style = typography(TextVariant.Heading4),
                color = Color.Black,
                textAlign = TextAlign.Center,
                modifier = Modifier.padding(top = 8.dp, bottom = 64.dp)
            )

            Box(modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp)) {
                Image(
                    painter = painterResource(id = R.drawable.ic_arrow_vertical),
                    contentDescription = null,
                    modifier = Modifier
                        .align(Alignment.TopStart)
                        .offset(x = (-4).dp)
                        .width(55.dp)
                )

                Column(verticalArrangement = Arrangement.spacedBy(30.dp)) {
                    trialSteps.forEach { step ->
                        Row(verticalAlignment = Alignment.Top) {
                            Image(
                                painter = painterResource(id = step.third),
                                contentDescription = null,
                                modifier = Modifier.size(48.dp)
                            )

                            Spacer(modifier = Modifier.width(16.dp))

                            Column(
                                verticalArrangement = Arrangement.spacedBy(4.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Text(
                                    text = step.first,
                                    style = typography(TextVariant.Heading4),
                                    color = Color.Black
                                )
                                Text(
                                    text = step.second,
                                    style = typography(TextVariant.BodySmall),
                                    color = Color.Black
                                )
                            }
                        }
                    }
                }
            }
        }

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .align(Alignment.BottomCenter)
                .padding(horizontal = 24.dp)
                .offset(y = -(80).dp),
            contentAlignment = Alignment.Center
        ) {
            Button(
                onClick = navigate,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(46.dp),
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0077F7))
            ) {
                Text(
                    text = stringResource(R.string.start_7_day_free_trial),
                    style = typography(TextVariant.ButtonSmall),
                    color = Color.White
                )
            }
        }
    }
}

@Preview(showBackground = true)
@Composable
fun TrialStartedScreenPreview() {
    TrialStartedScreen(navigate = {})
}
