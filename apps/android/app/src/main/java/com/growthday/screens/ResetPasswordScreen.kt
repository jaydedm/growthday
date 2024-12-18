package com.growthday.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.text.ClickableText
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import com.amplifyframework.auth.AuthException
import com.amplifyframework.auth.cognito.exceptions.service.CodeExpiredException
import com.amplifyframework.auth.cognito.exceptions.service.CodeMismatchException
import com.amplifyframework.auth.cognito.exceptions.service.InvalidPasswordException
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
import com.growthday.utils.isValidPassword
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonType
import com.growthday.views.modifiers.ScreenModifiers.screenDefault
import com.growthday.views.modifiers.TextField
import com.growthday.views.modifiers.TextFieldModifiers.textFieldDefault
import com.growthday.views.modifiers.TextFieldType
import kotlinx.coroutines.launch

private data class ResetPasswordScreenState(
    val confirmationCode: MutableState<String> = mutableStateOf(""),
    val passwordError: MutableState<String?> = mutableStateOf(null),
    val confirmationCodeError: MutableState<String?> = mutableStateOf(null),
)

private val LocalFormState = compositionLocalOf { ResetPasswordScreenState() }

@Composable
fun ResetPasswordScreen() {
    LaunchedEffect(Unit) {
        AnalyticsService.screen(Identifiers.Screens.ResetPassword.resetPasswordPage)
    }
    Box(
        Modifier
            .screenDefault()
            .imePadding()
            .testTag(Identifiers.Screens.ResetPassword.title),
    ) {
        Column(modifier = Modifier.verticalScroll(rememberScrollState())) {
            BackNavButton()
            Title()
            Spacer(modifier = Modifier.height(4.dp))
            Subtitle()
            Spacer(modifier = Modifier.height(24.dp))
            ResetPasswordForm()
        }
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .align(Alignment.BottomCenter),
        ) {
            Footer()
        }
    }
}

@Composable
private fun Title() {
    Text(
        text = stringResource(R.string.enter_confirmation_code),
        style = typography(TextVariant.Heading1),
    )
}

@Composable
private fun Subtitle() {
    val email = LocalForgotPasswordState.current.verificationEmailAddress
    val navController = LocalUnauthNavController.current
    Row(Modifier.fillMaxWidth()) {
        AnnotatedText(
            annotationTag = "CHANGE", // NON-NLS
            annotation = Screen.ForgotPassword.route,
            nonClickableText = stringResource(R.string.check_email_for_code, email.value),
            clickableText = stringResource(R.string.change),
            style = typography(TextVariant.Caption)
        ) { annotation ->
            navController.popBackStack(annotation.item, false)
        }
    }
}

@Composable
private fun ResetPasswordForm() {
    CompositionLocalProvider(LocalFormState provides remember { ResetPasswordScreenState() }) {
        ConfirmationCodeField()
        ResendCodeButton()
        Spacer(modifier = Modifier.height(8.dp))
        PasswordField()
        Spacer(modifier = Modifier.height(8.dp))
        ConfirmPasswordField()
        Spacer(modifier = Modifier.height(16.dp))
        NextButton()
    }
}

@Composable
private fun ConfirmationCodeField() {
    val maxLength = 6
    val context = LocalContext.current
    val (confirmationCode, _, confirmationCodeError) = LocalFormState.current
    Row(Modifier.fillMaxWidth()) {
        TextField(
            modifier = Modifier
                .textFieldDefault()
                .testTag(Identifiers.Screens.ResetPassword.verificationCodeField),
            isError = confirmationCodeError.value != null,
            supportingText = {
                Text(
                    modifier = Modifier.fillMaxWidth(),
                    text = confirmationCodeError.value ?: "",
                    color = MaterialTheme.colorScheme.error
                )
            },
            type = TextFieldType.Numeric,
            value = confirmationCode.value,
            onValueChange = {
                if (it.length <= maxLength) {
                    confirmationCode.value = it
                }
                if (confirmationCode.value.isNotEmpty() && confirmationCode.value.length < 6) {
                    confirmationCodeError.value =
                        context.getString(R.string.error_confirmation_code_too_short)
                } else {
                    confirmationCodeError.value = null
                }

            }
        ) {
            Text(
                stringResource(R.string.confirmation_code_label),
                style = typography(TextVariant.Body)
            )
        }
    }
}

@Composable
private fun ResendCodeButton() {
    val email = LocalForgotPasswordState.current.verificationEmailAddress
    val context = LocalContext.current
    val authSession = LocalAuthSession.current
    val scope = rememberCoroutineScope()
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .testTag(Identifiers.Screens.ResetPassword.resendCodeButton),
        horizontalArrangement = Arrangement.End
    ) {
        Text(
            text = stringResource(R.string.resend_code),
            style = typography(TextVariant.Caption),
            color = MaterialTheme.colorScheme.primary,
            modifier = Modifier.clickable {
                scope.launch {
                    authSession.sendVerificationCode(email.value)
                    AnalyticsService.track(
                        Click(
                            elementId = Identifiers.Screens.ResetPassword.resendCodeButton,
                            type = ElementType.BUTTON,
                            name = context.getString(R.string.resend_code)
                        )
                    )
                }
            }
        )
    }
}

@Composable
private fun PasswordField() {
    val (_, newPassword, confirmNewPassword) = LocalForgotPasswordState.current
    val passwordError = LocalFormState.current.passwordError
    val context = LocalContext.current
    Row(Modifier.fillMaxWidth()) {
        TextField(
            modifier = Modifier
                .textFieldDefault()
                .testTag(Identifiers.Screens.ResetPassword.passwordField),
            type = TextFieldType.Password,
            isError = passwordError.value != null,
            supportingText = {
                val message = passwordError.value ?: ""
                Text(
                    modifier = Modifier.fillMaxWidth(),
                    text = message,
                    color = MaterialTheme.colorScheme.error
                )
            },
            value = newPassword.value,
            onValueChange = {
                newPassword.value = it
                if (!isValidPassword(it)) {
                    passwordError.value = context.getString(R.string.error_invalid_password)
                }
                if (it != confirmNewPassword.value) {
                    passwordError.value =
                        context.getString(R.string.error_passwords_do_not_match)
                }
                if (it == confirmNewPassword.value && isValidPassword(it)) {
                    passwordError.value = null
                }
            }
        ) {
            Text(
                stringResource(R.string.password_label),
                style = typography(TextVariant.Body)
            )
        }
    }
}

@Composable
private fun ConfirmPasswordField() {
    val context = LocalContext.current
    val (_, newPassword, confirmNewPassword) = LocalForgotPasswordState.current
    val passwordError = LocalFormState.current.passwordError
    Row(Modifier.fillMaxWidth()) {
        TextField(
            modifier = Modifier
                .textFieldDefault()
                .testTag(Identifiers.Screens.ResetPassword.confirmPasswordField),
            type = TextFieldType.Default,
            value = confirmNewPassword.value,
            onValueChange = {
                confirmNewPassword.value = it
                if (!isValidPassword(it)) {
                    passwordError.value = context.getString(R.string.error_invalid_password)
                }
                if (it != newPassword.value) {
                    passwordError.value =
                        context.getString(R.string.error_passwords_do_not_match)
                }
                if (it == newPassword.value && isValidPassword(it)) {
                    passwordError.value = null
                }
            },
        ) {
            Text(
                stringResource(R.string.confirm_password),
                style = typography(TextVariant.Body)
            )
        }
    }
}

@Composable
private fun NextButton() {
    val authSession = LocalAuthSession.current
    val navController = LocalUnauthNavController.current
    val context = LocalContext.current
    val (email, newPassword, confirmNewPassword) = LocalForgotPasswordState.current
    val (
        confirmationCode,
        passwordError,
        confirmCodeError,
    ) = LocalFormState.current
    val scope = rememberCoroutineScope()
    Button(
        modifier = Modifier
            .fillMaxWidth()
            .height(45.dp)
            .testTag(Identifiers.Screens.ResetPassword.submitCodeButton),
        type = ButtonType.Primary,
        enabled = (
            passwordError.value == null &&
                newPassword.value.isNotEmpty() &&
                confirmNewPassword.value.isNotEmpty() &&
                confirmationCode.value.isNotEmpty()),
        onClick = {
            scope.launch {
                val error: AuthException? =
                    authSession.confirmResetPassword(
                        email.value,
                        newPassword.value,
                        confirmationCode.value
                    )
                when (error) {
                    null -> {
                        navController.navigate(Screen.PasswordChangeComplete.route)
                        AnalyticsService.track(
                            Click(
                                elementId = Identifiers.Screens.ResetPassword.submitCodeButton,
                                type = ElementType.BUTTON,
                                name = context.getString(R.string.next)
                            )
                        )
                    }

                    is InvalidPasswordException -> passwordError.value =
                        error.cause?.localizedMessage

                    is CodeMismatchException -> confirmCodeError.value =
                        error.cause?.localizedMessage

                    is CodeExpiredException -> confirmCodeError.value =
                        error.cause?.localizedMessage

                    else -> confirmCodeError.value = error.cause?.localizedMessage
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
private fun Footer(modifier: Modifier = Modifier) {
    Row(
        modifier = modifier
            .fillMaxWidth()
            .padding(bottom = 40.dp),
        horizontalArrangement = Arrangement.Center,
    ) {
        val context = LocalContext.current
        AnnotatedText(
            annotationTag = "URL", // NON-NLS
            annotation = "mailto:support@growthday.com", // NON-NLS
            nonClickableText = stringResource(R.string.reset_password_footer_text),
            clickableText = stringResource(R.string.growthday_support_email),
            style = typography(TextVariant.Caption).copy(textAlign = TextAlign.Center)
        ) { annotation ->
            val intent = Intent(Intent.ACTION_SENDTO).apply {
                data = Uri.parse(annotation.item)
            }
            context.startActivity(intent)
        }
    }
}

@Composable
fun AnnotatedText(
    modifier: Modifier = Modifier,
    annotationTag: String,
    annotation: String,
    nonClickableText: String,
    clickableText: String,
    style: TextStyle,
    onClick: (AnnotatedString.Range<String>) -> Unit,
) {
    val annotatedString = buildAnnotatedString {
        // Non-clickable text
        withStyle(
            style = SpanStyle(
                color = MaterialTheme.colorScheme.onSurface
            )
        ) {
            append(nonClickableText)
        }

        append(" ")

        pushStringAnnotation(
            tag = annotationTag,
            annotation = annotation
        )
        // Clickable text
        withStyle(
            style = SpanStyle(
                color = MaterialTheme.colorScheme.primary,
            )
        ) {
            append(clickableText)
        }
        pop()
    }

    ClickableText(
        text = annotatedString,
        modifier = modifier,
        onClick = { offset ->
            annotatedString.getStringAnnotations(
                tag = annotationTag,
                start = offset,
                end = offset
            )
                .firstOrNull()?.let {
                    onClick(it)
                }
        },
        style = style,
    )
}
