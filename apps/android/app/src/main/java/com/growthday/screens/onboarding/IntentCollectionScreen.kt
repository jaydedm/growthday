package com.growthday.screens.onboarding

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.models.OnboardingViewModel
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.styles.DayBreak
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Identifiers
import com.growthday.views.LogoView

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun IntentCollectionScreen(
    viewModel: OnboardingViewModel,
    navigate: () -> Unit,
) {
    val intents = listOf(
        stringResource(R.string.productivity),
        stringResource(R.string.motivation),
        stringResource(R.string.mindset),
        stringResource(R.string.goals),
        stringResource(R.string.finances),
        stringResource(R.string.discipline),
        stringResource(R.string.habits),
        stringResource(R.string.family),
        stringResource(R.string.emotions),
        stringResource(R.string.leadership),
        stringResource(R.string.stress),
        stringResource(R.string.health),
        stringResource(R.string.entrepreneurship),
        stringResource(R.string.confidence),
        stringResource(R.string.communication)
    )

    LaunchedEffect(Unit) {
        AnalyticsService.screen(Identifiers.Screens.Onboarding.intentCollectionPage)
    }

    val selectedIntents = remember { mutableStateOf(setOf<String>()) }
    val isNextEnabled = selectedIntents.value.isNotEmpty()

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFFFBEADE), Color.White)))
    ) {
        Image(
            painter = painterResource(R.drawable.background_step1),
            contentDescription = null,
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize()
        )

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(vertical = 16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Spacer(modifier = Modifier.height(40.dp))

            LogoView(40.dp)

            Spacer(modifier = Modifier.height(40.dp))

            Text(
                text = stringResource(R.string.intent_collection_title),
                style = typography(TextVariant.Heading2),
                color = Color.White,
                textAlign = TextAlign.Center
            )

            Spacer(modifier = Modifier.height(24.dp))

            FlowRow(
                horizontalArrangement = Arrangement.Center,
                verticalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .align(Alignment.CenterHorizontally)
            ) {
                intents.forEach { intent ->
                    TagView(
                        tag = intent,
                        isSelected = selectedIntents.value.contains(intent)
                    ) {
                        if (selectedIntents.value.contains(intent)) {
                            selectedIntents.value -= intent
                        } else {
                            AnalyticsService.track(
                                Click(
                                    name = intent,
                                    type = ElementType.CHIPS,
                                    elementId = "intent-chip-$intent",
                                    parentId = Identifiers.Screens.Onboarding.intentCollectionPage
                                )
                            )
                            selectedIntents.value += intent
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.weight(1f))

            Button(
                onClick = {
                    AnalyticsService.track(
                        Click(
                            name = "Next",
                            type = ElementType.BUTTON,
                            elementId = Identifiers.Screens.Onboarding.intentCollectionNextButton,
                            parentId = Identifiers.Screens.Onboarding.intentCollectionPage
                        )
                    )
                    viewModel.updateIntents(
                        intents = selectedIntents.value.map { it },
                        onUpdated = navigate
                    )
                },
                enabled = isNextEnabled,
                modifier = Modifier
                    .padding(horizontal = 24.dp)
                    .padding(WindowInsets.navigationBars.asPaddingValues())
                    .fillMaxWidth()
                    .height(46.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = DayBreak,
                    disabledContainerColor = DayBreak.copy(alpha = 0.5f)
                ),
            ) {
                Text(
                    text = stringResource(R.string.next),
                    style = typography(TextVariant.ButtonSmall),
                    color = Color.White
                )
            }
        }
    }
}

@Composable
fun TagView(tag: String, isSelected: Boolean, onClick: () -> Unit) {
    Row(
        modifier = Modifier
            .padding(vertical = 4.dp, horizontal = 4.dp)
            .background(
                color = if (isSelected) Color(0xFFFFDDC0) else Color.White,
                shape = RoundedCornerShape(20.dp)
            )
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        if (isSelected) {
            Icon(
                imageVector = Icons.Default.Check,
                contentDescription = null,
                tint = Color(0xFFBF590B),
                modifier = Modifier.size(16.dp)
            )
            Spacer(modifier = Modifier.width(6.dp))
        }
        Text(
            text = tag,
            color = if (isSelected) Color(0xFFBF590B) else Color(0xFF202224),
            style = typography(TextVariant.Body),
        )
    }
}
