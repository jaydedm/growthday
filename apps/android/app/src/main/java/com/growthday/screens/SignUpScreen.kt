package com.growthday.screens

import SocialSignInButton
import TextDivider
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
import androidx.compose.ui.unit.dp
import com.amplifyframework.auth.AuthProvider
import com.amplifyframework.auth.cognito.exceptions.service.UsernameExistsException
import com.growthday.LocalAuthSession
import com.growthday.R
import com.growthday.models.AuthSessionModel
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Identifiers
import com.growthday.utils.isValidEmail
import com.growthday.utils.isValidPassword
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.views.modifiers.ButtonType
import com.growthday.views.modifiers.ScreenModifiers.screenDefault
import com.growthday.views.modifiers.TextField
import com.growthday.views.modifiers.TextFieldModifiers.textFieldDefault
import com.growthday.views.modifiers.TextFieldType
import kotlinx.coroutines.launch

private data class SignUpState(
    val email: MutableState<String> = mutableStateOf(""),
    val password: MutableState<String> = mutableStateOf(""),
    val emailError: MutableState<String?> = mutableStateOf(null),
    val passwordError: MutableState<String?> = mutableStateOf(null)
)

private val LocalFormState = compositionLocalOf { SignUpState() }

@Composable
fun SignUpScreen() {
    val scrollState = rememberScrollState()
    Box(
        modifier = Modifier
            .screenDefault()
            .imePadding()
            .testTag(Identifiers.Screens.SignUp.title),
        contentAlignment = Alignment.Center,
    ) {
        Column(
            modifier = Modifier
                .verticalScroll(scrollState)
        ) {
            Text("⚠\uFE0F The sign up flow is a work-in-progress. You should be able to input your email and password to create an account below, but you will not receive offers or subscription types until after the Braze/RevenueCat integrations.")
            SignUpForm()
        }
    }
}

@Composable
private fun SignUpForm() {
    Spacer(modifier = Modifier.padding(vertical = 40.dp))
    SignUpTitle()
    CompositionLocalProvider(
        LocalFormState provides remember { SignUpState() }
    ) {
        EmailField()
        PasswordField()
        Spacer(modifier = Modifier.height(16.dp))
        SignUpButton()

    }
    TextDivider(stringResource(R.string.or))
    SocialSignInButton(
        authProvider = AuthProvider.google(),
        iconId = R.drawable.ic_sso_google,
        buttonTextId = R.string.continue_with_google,
        elementId = Identifiers.Screens.SignIn.googleSsoButton
    )
    Spacer(modifier = Modifier.height(8.dp))
    SocialSignInButton(
        authProvider = AuthProvider.facebook(),
        iconId = R.drawable.ic_sso_facebook,
        buttonTextId = R.string.continue_with_facebook,
        elementId = Identifiers.Screens.SignIn.facebookSsoButton
    )
}

@Composable
private fun SignUpTitle() {
    Row(
        Modifier
            .fillMaxWidth()
    ) {
        Text(
            text = stringResource(R.string.sign_up),
            style = typography(TextVariant.Heading2),
            modifier = Modifier.padding(horizontal = 16.dp)
        )
    }
}

@Composable
private fun EmailField() {
    val context = LocalContext.current
    val formState = LocalFormState.current
    Row(Modifier.fillMaxWidth()) {
        TextField(
            modifier = Modifier
                .textFieldDefault()
                .testTag(Identifiers.Screens.SignUp.emailField),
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
                when {
                    isValidEmail(it) || it.isEmpty() -> formState.emailError.value = null
                    !isValidEmail(it) -> formState.emailError.value =
                        context.getString(R.string.error_invalid_email)
                }
                formState.email.value = it
            }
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
fun SignUpButton() {
    val scope = rememberCoroutineScope()
    val authSessionModel: AuthSessionModel = LocalAuthSession.current
    val (email, password, emailError, passwordError) = LocalFormState.current
    Button(
        modifier = Modifier
            .buttonDefault()
            .fillMaxWidth()
            .testTag(Identifiers.Screens.SignUp.submitButton),
        type = ButtonType.Primary,
        enabled = (
            email.value.isNotEmpty() &&
                password.value.isNotEmpty() &&
                isValidPassword(password.value)
            ),
        onClick = {
            scope.launch {
                when (val error = authSessionModel.signUp(email.value, password.value)) {
                    null -> {}
                    is UsernameExistsException -> {
                        passwordError.value = null
                        emailError.value = error.cause?.localizedMessage
                    }

                    else -> emailError.value = error.cause?.localizedMessage
                }
            }
        },
    ) {
        Text(
            stringResource(R.string.sign_up),
            style = typography(TextVariant.ButtonSmall)
        )
    }
}
