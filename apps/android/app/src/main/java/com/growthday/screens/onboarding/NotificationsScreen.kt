package com.growthday.screens.onboarding

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.res.vectorResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import com.growthday.R
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Identifiers

@Composable
fun NotificationsScreen(navigate: () -> Unit) {
    val context = LocalContext.current

    LaunchedEffect(Unit) {
        AnalyticsService.screen(Identifiers.Screens.Onboarding.notificationPage)
    }

    val requestPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission(),
        onResult = { _ ->
            navigate()
        }
    )

    val notificationSteps = listOf(
        Triple(
            stringResource(R.string.notification_title_streaks),
            stringResource(R.string.notification_message_streaks),
            R.drawable.ic_fire
        ),
        Triple(
            stringResource(R.string.notification_title_events),
            stringResource(R.string.notification_message_events),
            R.drawable.ic_play
        ),
        Triple(
            stringResource(R.string.notification_title_review),
            stringResource(R.string.notification_message_review),
            R.drawable.ic_book
        )
    )

    val switchStates = remember { mutableStateOf(List(notificationSteps.size) { true }) }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFFFDDEC0), Color.White)))
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            Box(modifier = Modifier.fillMaxWidth()) {
                Image(
                    painter = painterResource(id = R.drawable.notification_background),
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(333.dp)
                        .align(Alignment.TopCenter)
                )

                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Spacer(modifier = Modifier.height(70.dp))

                    Box(
                        modifier = Modifier.size(70.dp),
                        contentAlignment = Alignment.Center,
                    ) {
                        Image(
                            painter = painterResource(id = R.drawable.app_icon),
                            contentDescription = null,
                            modifier = Modifier
                                .size(60.dp)
                                .align(Alignment.Center)
                        )
                    }

                    Spacer(modifier = Modifier.height(20.dp))

                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 16.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = stringResource(R.string.build_high),
                            style = typography(TextVariant.Heading1),
                            textAlign = TextAlign.Center,
                            color = Color.Black,
                        )

                        Text(
                            text = stringResource(R.string.performance_habits),
                            style = typography(TextVariant.Heading1),
                            textAlign = TextAlign.Center,
                            color = Color.Black,
                            modifier = Modifier.padding(bottom = 14.dp)
                        )

                        Text(
                            text = stringResource(R.string.best_results_message),
                            style = typography(TextVariant.Heading5),
                            textAlign = TextAlign.Center,
                            color = Color.Black,
                        )
                    }
                }
            }

            Column(modifier = Modifier.fillMaxWidth()) {
                notificationSteps.forEachIndexed { index, (title, description, iconRes) ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(top = 24.dp, end = 30.dp, start = 40.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(
                            modifier = Modifier
                                .size(48.dp)
                                .background(Color(color = 0xFFFFF7ED), shape = CircleShape)
                                .border(
                                    width = 1.dp,
                                    color = Color(0xFFFF770E),
                                    shape = CircleShape
                                )
                                .padding(4.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = ImageVector.vectorResource(id = iconRes),
                                contentDescription = null,
                                tint = Color(0xFFFF770E),
                                modifier = Modifier.size(20.dp)
                            )
                        }

                        Column(
                            modifier = Modifier
                                .padding(start = 14.dp, end = 10.dp)
                                .weight(1f)
                        ) {
                            Text(
                                text = title,
                                style = typography(TextVariant.Heading4),
                                color = Color.Black
                            )
                            Text(
                                text = description,
                                style = typography(TextVariant.BodySmall),
                                color = Color.Black
                            )
                        }

                        Switch(
                            checked = switchStates.value[index],
                            onCheckedChange = {
                                switchStates.value = switchStates.value.toMutableList().apply {
                                    this[index] = it
                                }
                            },
                            colors = SwitchDefaults.colors(
                                checkedThumbColor = Color.White,
                                uncheckedThumbColor = Color.White,
                                checkedTrackColor = Color(0xFF0077F7),
                                uncheckedTrackColor = Color.Gray
                            )
                        )
                    }
                }
            }
        }

        Column(
            modifier = Modifier
                .padding(horizontal = 24.dp, vertical = 8.dp)
                .padding(WindowInsets.navigationBars.asPaddingValues())
                .fillMaxWidth()
                .align(Alignment.BottomCenter),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Button(
                onClick = {
                    AnalyticsService.track(
                        Click(
                            name = "Next",
                            type = ElementType.BUTTON,
                            elementId = Identifiers.Screens.Onboarding.notificationNextButton,
                            parentId = Identifiers.Screens.Onboarding.notificationPage
                        )
                    )
                    if (ContextCompat.checkSelfPermission(
                            context,
                            Manifest.permission.POST_NOTIFICATIONS
                        ) == PackageManager.PERMISSION_GRANTED
                    ) {
                        navigate()
                    } else {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                            requestPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                        } else {
                            navigate()
                        }
                    }
                },
                modifier = Modifier.fillMaxWidth().height(46.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = Color(0xFF0077F7)
                ),
            ) {
                Text(
                    text = stringResource(R.string.next),
                    style = typography(TextVariant.ButtonSmall),
                    color = Color.White
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            Text(
                text = stringResource(R.string.maybe_later),
                style = typography(TextVariant.ButtonSmall),
                color = Color(0xFF0077F7),
                textAlign = TextAlign.Center,
                modifier = Modifier.clickable {
                    AnalyticsService.track(
                        Click(
                            name = "Maybe Later",
                            type = ElementType.BUTTON,
                            elementId = Identifiers.Screens.Onboarding.notificationSkipButton,
                            parentId = Identifiers.Screens.Onboarding.notificationPage
                        )
                    )
                    navigate()
                }
            )
        }
    }
}

@Preview(showBackground = true)
@Composable
fun NotificationsScreenPreview() {
    NotificationsScreen(navigate = {})
}
