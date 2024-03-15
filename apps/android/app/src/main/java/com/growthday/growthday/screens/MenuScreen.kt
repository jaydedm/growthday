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
import com.growthday.growthday.LocalAnalyticsService
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.R
import com.growthday.growthday.services.AnalyticsEvent
import com.growthday.growthday.services.ClickProperties
import com.growthday.growthday.services.ElementType
import com.growthday.growthday.utils.TestTags
import kotlinx.coroutines.launch

@Preview
@Composable
fun MenuScreen() {
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    val analytics = LocalAnalyticsService.current
    val authSession = LocalAuthSession.current
    Column(
        modifier = Modifier
            .fillMaxSize()
            .testTag(TestTags.Screens.MENU),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Button(
            modifier = Modifier.testTag(TestTags.Buttons.SIGN_OUT),
            onClick = {
                scope.launch {
                    analytics.track(
                        AnalyticsEvent.Click,
                        ClickProperties(
                            id = TestTags.Buttons.SIGN_OUT,
                            parentId = context.getString(R.string.menu_label),
                            type = ElementType.BUTTON,
                            name = context.getString(R.string.sign_out)
                        )
                    )
                    analytics.reset(true)
                    authSession.signOut()
                }
            }
        ) {
            Text(text = stringResource(R.string.sign_out))
        }
    }
}
