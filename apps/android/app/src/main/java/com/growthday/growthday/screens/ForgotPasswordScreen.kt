package com.growthday.growthday.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.navigation.NavHostController
import com.growthday.growthday.LocalAnalyticsService
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.R
import com.growthday.growthday.navigation.LocalForgotPasswordState
import com.growthday.growthday.navigation.LocalUnauthNavController
import com.growthday.growthday.navigation.Screen
import com.growthday.growthday.services.AnalyticsEvent
import com.growthday.growthday.services.ClickProperties
import com.growthday.growthday.services.ElementType
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography
import com.growthday.growthday.utils.TestTags
import com.growthday.growthday.utils.isValidEmail
import com.growthday.growthday.views.modifiers.Button
import com.growthday.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.growthday.views.modifiers.ButtonType
import com.growthday.growthday.views.modifiers.ScreenModifiers.screenDefault
import com.growthday.growthday.views.modifiers.TextField
import com.growthday.growthday.views.modifiers.TextFieldModifiers.textFieldDefault
import com.growthday.growthday.views.modifiers.TextFieldType
import kotlinx.coroutines.launch

@Composable
fun ForgotPasswordScreen() {
    val unauthNavController = LocalUnauthNavController.current
    BackHandler {
        // TODO: Wipe stack state here
        unauthNavController.popBackStack(route = "signIn", inclusive = false)
    }
    Box(
        Modifier
            .screenDefault()
            .testTag(TestTags.Screens.FORGOT_PASSWORD),
        contentAlignment = Alignment.Center,
    ) {
        Column(Modifier.fillMaxHeight()) {
            Spacer(modifier = Modifier.padding(vertical = 40.dp))
            Title()
            Spacer(modifier = Modifier.padding(3.dp))
            Subtitle()
            ForgotPasswordForm()
        }
        Row(Modifier.align(Alignment.BottomCenter)) {
            BackToLogInButton()
        }
    }
}

@Composable
private fun ForgotPasswordForm() {
    var resetPasswordError by remember { mutableStateOf<String?>(null) }
    EmailField(resetPasswordError)
    Spacer(modifier = Modifier.padding(8.dp))
    NextButton { resetPasswordError = it }
    HaveCodeButton()
}

@Composable
private fun Title() {
    val context = LocalContext.current
    Row(
        Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.Start
    ) {
        Text(
            text = context.getString(R.string.forgot_password),
            style = typography(TextVariant.Heading2),
            modifier = Modifier.padding(horizontal = 16.dp),
            textAlign = TextAlign.Left
        )
    }
}

@Composable
private fun Subtitle() {
    Row(
        Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.Start
    ) {
        Text(
            text = stringResource(R.string.forgot_password_subtitle),
            style = typography(TextVariant.Caption),
            modifier = Modifier.padding(horizontal = 16.dp),
            textAlign = TextAlign.Left,
            color = MaterialTheme.colorScheme.onSurface
        )
    }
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
                .testTag(TestTags.Inputs.EMAIL),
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
    val analytics = LocalAnalyticsService.current
    val context = LocalContext.current
    val email = LocalForgotPasswordState.current.verificationEmailAddress
    val navController = LocalUnauthNavController.current
    val scope = rememberCoroutineScope()
    Button(
        modifier = Modifier
            .buttonDefault()
            .fillMaxWidth()
            .testTag(TestTags.Buttons.SEND_VERIFICATION_CODE),
        type = ButtonType.Primary,
        enabled = email.value.isNotEmpty() && isValidEmail(email.value),
        onClick = {
            scope.launch {
                val error = authSession.sendVerificationCode(email.value)
                val errorMessage = error?.cause?.localizedMessage
                onResetPasswordError(errorMessage)
                if (error == null) {
                    navController.navigate(Screen.ResetPassword.route)
                    analytics.track(
                        AnalyticsEvent.Click,
                        ClickProperties(
                            id = TestTags.Buttons.SEND_VERIFICATION_CODE,
                            parentId = TestTags.Screens.FORGOT_PASSWORD,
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
    val analytics = LocalAnalyticsService.current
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
                .testTag(TestTags.Buttons.FORGOT_PASSWORD_HAVE_CODE),
            type = ButtonType.Ghost,
            enabled = email.value.isNotEmpty() && isValidEmail(email.value),
            onClick = {
                scope.launch {
                    analytics.track(
                        AnalyticsEvent.Click,
                        ClickProperties(
                            id = TestTags.Buttons.FORGOT_PASSWORD_HAVE_CODE,
                            parentId = TestTags.Screens.FORGOT_PASSWORD,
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

@Composable
private fun BackToLogInButton(modifier: Modifier = Modifier) {
    val navController: NavHostController = LocalUnauthNavController.current
    val analytics = LocalAnalyticsService.current
    val context = LocalContext.current
    Row(
        modifier = modifier
            .fillMaxWidth(),
        horizontalArrangement = Arrangement.Center
    ) {
        Button(
            modifier = Modifier
                .buttonDefault()
                .testTag(TestTags.Buttons.BACK_TO_SIGN_IN),
            onClick = {
                navController.navigateUp()
                analytics.track(
                    AnalyticsEvent.Click,
                    ClickProperties(
                        id = TestTags.Buttons.BACK_TO_SIGN_IN,
                        parentId = TestTags.Screens.FORGOT_PASSWORD,
                        type = ElementType.BUTTON,
                        name = context.getString(R.string.back_to_sign_in)
                    )
                )
            },
            type = ButtonType.Ghost
        ) {
            Text(
                text = stringResource(R.string.back_to_sign_in),
                style = typography(TextVariant.Caption),
                color = MaterialTheme.colorScheme.primary
            )
        }
    }
}
