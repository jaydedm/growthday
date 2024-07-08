package com.growthday.growthday.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.tooling.preview.Preview
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.R
import com.growthday.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.Click
import com.growthday.growthday.services.analytics.ElementType
import com.growthday.growthday.utils.Identifiers
import com.growthday.growthday.views.player.MediaPlayerUIState
import kotlinx.coroutines.launch

@Preview
@Composable
fun MenuScreen() {
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    val authSession = LocalAuthSession.current
    val playerModel = rememberPlayerViewModel()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .testTag(Identifiers.Screens.Menu.title),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Button(
            modifier = Modifier.testTag(Identifiers.Screens.Menu.signOutButton),
            onClick = {
                scope.launch {
                    MediaPlayerUIState.reset()
                    playerModel.stop()
                    AnalyticsService.track(
                        Click(
                            elementId = Identifiers.Screens.Menu.signOutButton,
                            type = ElementType.BUTTON,
                            name = context.getString(R.string.sign_out)
                        )
                    )
                    AnalyticsService.reset()
                    authSession.signOut()
                }
            }
        ) {
            Text(text = stringResource(R.string.sign_out))
        }
    }
}
