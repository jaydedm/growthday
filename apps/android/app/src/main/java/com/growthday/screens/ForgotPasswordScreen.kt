package com.growthday.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.navigation.NavHostController
import com.growthday.LocalAuthSession
import com.growthday.R
import com.growthday.navigation.BackNavButton
import com.growthday.navigation.LocalForgotPasswordState
import com.growthday.navigation.LocalUnauthNavController
import com.growthday.navigation.Screen
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Identifiers
import com.growthday.utils.isValidEmail
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.views.modifiers.ButtonType
import com.growthday.views.modifiers.ScreenModifiers.screenDefault
import com.growthday.views.modifiers.TextField
import com.growthday.views.modifiers.TextFieldModifiers.textFieldDefault
import com.growthday.views.modifiers.TextFieldType
import kotlinx.coroutines.launch

@Composable
fun ForgotPasswordScreen() {
    val unauthNavController = LocalUnauthNavController.current

    LaunchedEffect(Unit) {
        AnalyticsService.screen(Identifiers.Screens.ForgotPassword.forgotPasswordPage)
    }

    BackHandler {
        unauthNavController.popBackStack(route = Screen.SignIn.route, inclusive = false)
    }

    Box(
        Modifier
            .screenDefault()
            .imePadding()
            .testTag(Identifiers.Screens.ForgotPassword.title),
    ) {
        Column(
            modifier = Modifier
                .verticalScroll(rememberScrollState())
                .padding(vertical = 16.dp)
        ) {
            BackNavButton()
            Title()
            Spacer(modifier = Modifier.height(4.dp))
            Subtitle()
            Spacer(modifier = Modifier.height(24.dp))
            ForgotPasswordForm()
        }
    }
}

@Composable
private fun Title() {
    Text(
        text = stringResource(R.string.forgot_password),
        style = typography(TextVariant.Heading1),
    )
}

@Composable
private fun Subtitle() {
    Text(
        text = stringResource(R.string.forgot_password_subtitle),
        style = typography(TextVariant.Caption),
        color = MaterialTheme.colorScheme.onSurface
    )
}

@Composable
private fun ForgotPasswordForm() {
    var resetPasswordError by remember { mutableStateOf<String?>(null) }

    EmailField(resetPasswordError)
    Spacer(modifier = Modifier.height(16.dp))
    NextButton { resetPasswordError = it }
    Spacer(modifier = Modifier.height(8.dp))
    HaveCodeButton()
}

@Composable
private fun EmailField(
    resetPasswordError: String?,
) {
    val context = LocalContext.current
    val email = LocalForgotPasswordState.current.verificationEmailAddress
    var isEmailValid by remember { mutableStateOf(true) }
    val isError = !isEmailValid || resetPasswordError != null
    Row(Modifier.fillMaxWidth()) {
        TextField(
            modifier = Modifier
                .textFieldDefault()
                .testTag(Identifiers.Screens.ForgotPassword.emailField),
            type = TextFieldType.Default,
            value = email.value,
            isError = isError,
            supportingText = {
                var message = ""
                if (resetPasswordError != null) {
                    message = resetPasswordError
                } else if (!isEmailValid) {
                    message = context.getString(R.string.error_invalid_email)
                }
                Text(
                    modifier = Modifier.fillMaxWidth(),
                    text = message,
                    color = MaterialTheme.colorScheme.error
                )
            },
            onValueChange = {
                email.value = it
                isEmailValid = isValidEmail(it)
            },
        ) {
            Text(
                stringResource(R.string.email_label),
                style = typography(TextVariant.Body)
            )
        }
    }
}

@Composable
private fun NextButton(onResetPasswordError: (String?) -> Unit) {
    val authSession = LocalAuthSession.current
    val context = LocalContext.current
    val email = LocalForgotPasswordState.current.verificationEmailAddress
    val navController = LocalUnauthNavController.current
    val scope = rememberCoroutineScope()

    Button(
        modifier = Modifier
            .padding(vertical = 8.dp)
            .height(45.dp)
            .fillMaxWidth()
            .testTag(Identifiers.Screens.ForgotPassword.sendCodeButton),
        type = ButtonType.Primary,
        enabled = email.value.isNotEmpty() && isValidEmail(email.value),
        onClick = {
            scope.launch {
                val error = authSession.sendVerificationCode(email.value)
                val errorMessage = error?.cause?.localizedMessage
                onResetPasswordError(errorMessage)
                if (error == null) {
                    navController.navigate(Screen.ResetPassword.route)
                    AnalyticsService.track(
                        Click(
                            elementId = Identifiers.Screens.ForgotPassword.sendCodeButton,
                            type = ElementType.BUTTON,
                            name = context.getString(R.string.next)
                        )
                    )
                }
            }
        }
    ) {
        Text(
            text = stringResource(R.string.next),
            style = typography(TextVariant.ButtonSmall)
        )
    }
}

@Composable
private fun HaveCodeButton() {
    val navController: NavHostController = LocalUnauthNavController.current
    val context = LocalContext.current
    val email = LocalForgotPasswordState.current.verificationEmailAddress
    val scope = rememberCoroutineScope()
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.Center
    ) {
        Button(
            modifier = Modifier
                .buttonDefault()
                .fillMaxWidth()
                .testTag(Identifiers.Screens.ForgotPassword.haveCodeButton),
            type = ButtonType.Ghost,
            enabled = email.value.isNotEmpty() && isValidEmail(email.value),
            onClick = {
                scope.launch {
                    AnalyticsService.track(
                        Click(
                            elementId = Identifiers.Screens.ForgotPassword.haveCodeButton,
                            type = ElementType.BUTTON,
                            name = context.getString(R.string.already_have_a_code)
                        )
                    )
                    navController.navigate(Screen.ResetPassword.route)
                }
            }
        ) {
            Text(
                text = stringResource(R.string.already_have_a_code),
                style = typography(TextVariant.ButtonSmall)
            )
        }
    }
}
