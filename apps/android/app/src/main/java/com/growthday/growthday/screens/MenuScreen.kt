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
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.tooling.preview.Preview
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.R
import com.growthday.growthday.utils.TestTags
import kotlinx.coroutines.launch

@Preview
@Composable
fun MenuScreen() {
    val scope = rememberCoroutineScope()
    val authSession = LocalAuthSession.current
    Column(
        modifier = Modifier
            .fillMaxSize()
            .testTag(TestTags.Screens.MENU),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Button(
            modifier = Modifier.testTag(TestTags.Buttons.SIGN_OUT_BUTTON),
            onClick = { scope.launch { authSession.signOut() } }) {
            Text(text = stringResource(R.string.auth_sign_out))
        }
    }
}