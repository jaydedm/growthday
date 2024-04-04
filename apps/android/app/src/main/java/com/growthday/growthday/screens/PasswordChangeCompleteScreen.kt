package com.growthday.growthday.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.R
import com.growthday.growthday.navigation.LocalForgotPasswordState
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.Click
import com.growthday.growthday.services.analytics.ElementType
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography
import com.growthday.growthday.utils.Identifiers
import com.growthday.growthday.views.modifiers.Button
import com.growthday.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.growthday.views.modifiers.ButtonType
import kotlinx.coroutines.launch

@Composable
fun PasswordChangeCompleteScreen() {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .testTag(Identifiers.Screens.PasswordChangeComplete.title),
        contentAlignment = Alignment.Center
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Title()
            Spacer(modifier = Modifier.padding(10.dp))
            ContinueButton()
        }
    }
}

@Composable
private fun Title() {
    Row(
        Modifier.fillMaxWidth()
    ) {
        Text(
            text = stringResource(R.string.password_change_success),
            style = typography(TextVariant.Heading2),
            modifier = Modifier.padding(16.dp),
            textAlign = TextAlign.Center,
        )
    }
}

@Composable
private fun ContinueButton() {
    val authSession = LocalAuthSession.current
    val context = LocalContext.current
    val (verificationEmail, newPassword) = LocalForgotPasswordState.current
    val scope = rememberCoroutineScope()
    Row(Modifier.fillMaxWidth()) {
        Button(
            type = ButtonType.Primary,
            onClick = {
                scope.launch {
                    authSession.signIn(
                        verificationEmail.value,
                        newPassword.value
                    )
                    AnalyticsService.track(
                        Click(
                            elementId = Identifiers.Screens.PasswordChangeComplete.continueToAppButton,
                            type = ElementType.BUTTON,
                            name = context.getString(R.string.continue_to_app)
                        )
                    )
                }
            },
            modifier = Modifier
                .buttonDefault()
                .fillMaxWidth()
                .testTag(Identifiers.Screens.PasswordChangeComplete.continueToAppButton)
        ) {
            Text(
                text = stringResource(R.string.continue_to_app),
                style = typography(TextVariant.ButtonSmall),
                color = MaterialTheme.colorScheme.onPrimary
            )
        }
    }
}
