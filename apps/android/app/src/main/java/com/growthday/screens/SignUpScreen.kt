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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.ClickableText
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import com.growthday.LocalAuthSession
import com.growthday.R
import com.growthday.models.AuthSessionModel
import com.growthday.navigation.BackNavButton
import com.growthday.navigation.LocalUnauthNavController
import com.growthday.navigation.Screen
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Identifiers
import com.growthday.utils.getHighLightColor
import com.growthday.utils.isValidEmail
import com.growthday.utils.isValidPassword
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonType
import com.growthday.views.modifiers.ScreenModifiers.screenDefault
import com.growthday.views.modifiers.TextField
import com.growthday.views.modifiers.TextFieldModifiers.textFieldDefault
import com.growthday.views.modifiers.TextFieldType

private data class SignUpState(
    val email: MutableState<String> = mutableStateOf(""),
    val password: MutableState<String> = mutableStateOf(""),
    val emailError: MutableState<String?> = mutableStateOf(null),
    val passwordError: MutableState<String?> = mutableStateOf(null),
)

private val LocalFormState =
    compositionLocalOf<SignUpState> { error("No SignUp form state provided") }

@Composable
fun SignUpScreen() {
    val authSessionModel: AuthSessionModel = LocalAuthSession.current

    DisposableEffect(Unit) {
        onDispose {
            authSessionModel.clearErrors()
        }
    }

    LaunchedEffect(Unit) {
        AnalyticsService.reset(clearAnonymousId = true)
    }

    Box(
        modifier = Modifier
            .screenDefault()
            .imePadding()
            .testTag(Identifiers.Screens.SignUp.title),
    ) {
        Column(
            modifier = Modifier
                .verticalScroll(rememberScrollState())
                .padding(vertical = 16.dp)
        ) {
            BackNavButton()
            SignUpTitle()
            Spacer(modifier = Modifier.height(4.dp))
            LoginButton()
            Spacer(modifier = Modifier.height(24.dp))
            SignUpForm()
        }
    }
}

@Composable
private fun SignUpTitle() {
    Text(
        text = stringResource(R.string.sign_up),
        style = typography(TextVariant.Heading1),
    )
}

@Composable
private fun SignUpForm() {
    val authSessionModel: AuthSessionModel = LocalAuthSession.current
    val authError = authSessionModel.error.collectAsState()
    val formState = remember { SignUpState() }

    LaunchedEffect(authError.value) {
        authError.value?.let {
            formState.emailError.value = it.cause?.localizedMessage
        }
    }

    CompositionLocalProvider(LocalFormState provides formState) {
        EmailField()
        PasswordField()
        TermsAndConditionsText()
        SignUpButton()
    }
}

@Composable
private fun TermsAndConditionsText() {
    val context = LocalContext.current

    val annotatedString = buildAnnotatedString {
        append(
            buildString {
                append(stringResource(R.string.by_registering))
                append(" ")
            }
        )

        pushStringAnnotation(tag = TERMS_TAG, annotation = TERMS_URL)
        withStyle(style = SpanStyle(color = getHighLightColor())) {
            append(stringResource(R.string.terms_of_use))
        }
        pop()

        append(
            buildString {
                append(" ")
                append(stringResource(R.string.and))
                append(" ")
            }
        )

        pushStringAnnotation(tag = PRIVACY_TAG, annotation = PRIVACY_URL)
        withStyle(style = SpanStyle(color = getHighLightColor())) {
            append(stringResource(R.string.privacy_policy))
        }
        pop()

        append(".")
    }

    ClickableText(
        text = annotatedString,
        style = typography(TextVariant.CaptionSemiBold).copy(
            color = MaterialTheme.colorScheme.onSurface,
        ),
        onClick = { offset ->
            annotatedString.getStringAnnotations(tag = TERMS_TAG, start = offset, end = offset)
                .firstOrNull()?.let { annotation ->
                    val intent = Intent(Intent.ACTION_VIEW, Uri.parse(annotation.item))
                    context.startActivity(intent)
                }
            annotatedString.getStringAnnotations(tag = PRIVACY_TAG, start = offset, end = offset)
                .firstOrNull()?.let { annotation ->
                    val intent = Intent(Intent.ACTION_VIEW, Uri.parse(annotation.item))
                    context.startActivity(intent)
                }
        }
    )
}

@Composable
private fun EmailField() {
    val context = LocalContext.current
    val formState = LocalFormState.current
    Row(Modifier.fillMaxWidth()) {
        val element = Identifiers.Screens.SignUp.emailField
        TextField(
            modifier = Modifier
                .textFieldDefault()
                .testTag(element),
            value = formState.email.value,
            isError = formState.emailError.value != null,
            supportingText = {
                Text(
                    modifier = Modifier.fillMaxWidth(),
                    text = formState.emailError.value ?: "",
                    color = MaterialTheme.colorScheme.error
                )
            },
            type = TextFieldType.Default,
            onValueChange = {
                AnalyticsService.track(
                    Click(
                        elementId = element,
                        type = ElementType.TEXT,
                        name = "Email Address"
                    )
                )
                when {
                    isValidEmail(it) || it.isEmpty() -> formState.emailError.value = null
                    !isValidEmail(it) -> formState.emailError.value =
                        context.getString(R.string.error_invalid_email)
                }
                formState.email.value = it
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
private fun PasswordField() {
    val context = LocalContext.current
    val formState = LocalFormState.current
    Row(Modifier.fillMaxWidth()) {
        TextField(
            modifier = Modifier
                .textFieldDefault()
                .testTag(Identifiers.Screens.SignUp.passwordField),
            type = TextFieldType.Password,
            isError = formState.passwordError.value != null,
            supportingText = {
                Text(
                    modifier = Modifier.fillMaxWidth(),
                    text = formState.passwordError.value ?: "",
                    color = MaterialTheme.colorScheme.error
                )
            },
            value = formState.password.value,
            onValueChange = {
                formState.password.value = it
                when {
                    !isValidPassword(it) -> formState.passwordError.value =
                        context.getString(R.string.error_invalid_password)

                    else -> formState.passwordError.value = null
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
private fun LoginButton() {
    val navController = LocalUnauthNavController.current
    Row {
        Text(
            text = stringResource(R.string.account_have_account),
            style = typography(TextVariant.BodySmall),
            color = MaterialTheme.colorScheme.onSurface
        )
        Spacer(modifier = Modifier.width(4.dp))
        Text(
            text = stringResource(R.string.sign_in),
            style = typography(TextVariant.BodySmall).copy(
                textDecoration = TextDecoration.Underline
            ),
            color = getHighLightColor(),
            modifier = Modifier.clickable {
                navController.navigate(Screen.SignIn.route)
            }
        )
    }
}

@Composable
fun SignUpButton() {
    val authSessionModel: AuthSessionModel = LocalAuthSession.current
    val isSubmitting = authSessionModel.isAuthenticating.collectAsState()
    val formState = LocalFormState.current
    val (email, password) = formState

    Button(
        modifier = Modifier
            .padding(vertical = 24.dp)
            .height(45.dp)
            .fillMaxWidth()
            .testTag(Identifiers.Screens.SignUp.submitButton)
            .semantics { contentDescription = "Submit Sign Up Form" },
        type = ButtonType.Primary,
        enabled = (
            !isSubmitting.value &&
                email.value.isNotEmpty() &&
                password.value.isNotEmpty() &&
                isValidPassword(password.value)
            ),
        onClick = {
            authSessionModel.signUp(email.value, password.value)
        },
    ) {
        Row(
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.fillMaxWidth()
        ) {
            if (isSubmitting.value) {
                CircularProgressIndicator(
                    modifier = Modifier
                        .size(20.dp),
                    color = MaterialTheme.colorScheme.primary,
                    strokeWidth = 2.dp
                )
            } else {
                Text(
                    stringResource(R.string.sign_up),
                    style = typography(TextVariant.ButtonSmall)
                )
            }
        }
    }
}
