package com.growthday.growthday.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.text.ClickableText
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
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
import com.growthday.growthday.utils.isValidPassword
import com.growthday.growthday.views.modifiers.Button
import com.growthday.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.growthday.views.modifiers.ButtonType
import com.growthday.growthday.views.modifiers.ScreenModifiers.screenDefault
import com.growthday.growthday.views.modifiers.TextField
import com.growthday.growthday.views.modifiers.TextFieldModifiers.textFieldDefault
import com.growthday.growthday.views.modifiers.TextFieldType
import kotlinx.coroutines.launch

private data class ResetPasswordScreenState(
    val confirmationCode: MutableState<String> = mutableStateOf(""),
    val passwordError: MutableState<String?> = mutableStateOf(null),
    val confirmationCodeError: MutableState<String?> = mutableStateOf(null)
)

private val LocalFormState = compositionLocalOf { ResetPasswordScreenState() }

@Composable
fun ResetPasswordScreen() {
    Box(
        Modifier
            .screenDefault()
            .testTag(TestTags.Screens.RESET_PASSWORD),
        contentAlignment = Alignment.Center,
    ) {
        Column(Modifier.fillMaxHeight()) {
            Spacer(Modifier.padding(vertical = 40.dp))
            Title()
            Subtitle()
            Spacer(Modifier.padding(4.dp))
            ResetPasswordForm()
        }
        Row(Modifier.align(Alignment.BottomCenter)) {
            Footer()
        }
    }
}

@Composable
private fun ResetPasswordForm() {
    CompositionLocalProvider(
        LocalFormState provides remember { ResetPasswordScreenState() }
    ) {
        ConfirmationCodeField()
        ResendCodeButton()
        PasswordField()
        ConfirmPasswordField()
        Spacer(modifier = Modifier.padding(8.dp))
        NextButton()
    }
}

@Composable
private fun Title() {
    Row(
        Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.Start
    ) {
        Text(
            text = stringResource(R.string.enter_confirmation_code),
            style = typography(TextVariant.Heading2),
            modifier = Modifier.padding(horizontal = 16.dp)
        )
    }
}

@Composable
private fun Subtitle() {
    val email = LocalForgotPasswordState.current.verificationEmailAddress
    val navController = LocalUnauthNavController.current
    val analytics = LocalAnalyticsService.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    Row(
        Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.Start
    ) {
        AnnotatedText(
            modifier = Modifier
                .padding(horizontal = 17.dp)
                .testTag(TestTags.Buttons.RESET_PASSWORD_CHANGE_BUTTON),
            annotationTag = "CHANGE", // NON-NLS
            annotation = Screen.ForgotPassword.route,
            nonClickableText = stringResource(R.string.check_email_for_code, email.value),
            clickableText = stringResource(R.string.change),
            style = typography(TextVariant.Caption).copy(textAlign = TextAlign.Start)
        ) { annotation ->
            scope.launch {
                navController.popBackStack(annotation.item, false)
                analytics.track(
                    AnalyticsEvent.Click,
                    ClickProperties(
                        id = TestTags.Buttons.RESET_PASSWORD_CHANGE_BUTTON,
                        parentId = TestTags.Screens.RESET_PASSWORD,
                        type = ElementType.BUTTON,
                        name = context.getString(R.string.change)
                    )
                )
            }
        }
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
                .testTag(TestTags.Inputs.VERIFICATION_CODE),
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
    val analytics = LocalAnalyticsService.current
    val authSession = LocalAuthSession.current
    val scope = rememberCoroutineScope()
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.End
    ) {
        Button(
            modifier = Modifier
                .buttonDefault()
                .testTag(TestTags.Buttons.SEND_VERIFICATION_CODE),
            type = ButtonType.Ghost,
            onClick = {
                scope.launch {
                    authSession.sendVerificationCode(email.value)
                    analytics.track(
                        AnalyticsEvent.Click,
                        ClickProperties(
                            id = TestTags.Buttons.SEND_VERIFICATION_CODE,
                            parentId = TestTags.Screens.RESET_PASSWORD,
                            type = ElementType.BUTTON,
                            name = context.getString(R.string.resend_code)
                        )
                    )
                }
            }
        ) {
            Text(
                stringResource(R.string.resend_code),
                style = typography(TextVariant.Caption)
            )
        }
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
                .testTag(TestTags.Inputs.PASSWORD),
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
                .testTag(TestTags.Inputs.CONFIRM_NEW_PASSWORD),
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
    val analytics = LocalAnalyticsService.current
    val (email, newPassword, confirmNewPassword) = LocalForgotPasswordState.current
    val (
        confirmationCode,
        passwordError,
        confirmCodeError
    ) = LocalFormState.current
    val scope = rememberCoroutineScope()
    Button(
        modifier = Modifier
            .buttonDefault()
            .fillMaxWidth()
            .testTag(TestTags.Buttons.RESET_PASSWORD_SUBMIT),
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
                        analytics.track(
                            AnalyticsEvent.Click,
                            ClickProperties(
                                id = TestTags.Buttons.RESET_PASSWORD_SUBMIT,
                                parentId = TestTags.Screens.RESET_PASSWORD,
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
            .padding(horizontal = 24.dp, vertical = 8.dp),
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
    onClick: (AnnotatedString.Range<String>) -> Unit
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
