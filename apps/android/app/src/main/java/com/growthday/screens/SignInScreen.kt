package com.growthday.screens

import SocialSignInButton
import TextDivider
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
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
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.navigation.NavHostController
import aws.sdk.kotlin.services.cognitoidentityprovider.model.NotAuthorizedException
import com.amplifyframework.auth.AuthProvider
import com.amplifyframework.auth.cognito.exceptions.service.InvalidPasswordException
import com.growthday.LocalAuthSession
import com.growthday.R
import com.growthday.models.AuthSessionModel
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

private data class SignInState(
    val email: MutableState<String> = mutableStateOf(""),
    val password: MutableState<String> = mutableStateOf(""),
    val emailError: MutableState<String?> = mutableStateOf(null),
    val passwordError: MutableState<String?> = mutableStateOf(null)
)

private const val TAG = "SignInScreen"
private val LocalFormState = compositionLocalOf { SignInState() }

@Composable
// TODO: enable scroll on landscape view
fun SignInScreen() {
    val authSessionModel: AuthSessionModel = LocalAuthSession.current

    DisposableEffect(Unit) {
        onDispose {
            authSessionModel.clearErrors()
        }
    }

    Box(
        modifier = Modifier
            .screenDefault()
            .testTag(Identifiers.Screens.SignIn.title),
        contentAlignment = Alignment.Center,
    ) {
        Column(
            modifier = Modifier
        ) {
            SignInTitle()
            SignInForm()
        }
        Row(
            modifier = Modifier.align(Alignment.BottomCenter)
        ) {
            FreeTrialButton()
        }
    }
}

@Composable
private fun SignInForm() {
    val formState = remember { SignInState() }
    val authSessionModel: AuthSessionModel = LocalAuthSession.current
    val authError = authSessionModel.error.collectAsState()

    LaunchedEffect(authError.value) {
        authError.value?.let {
            when (it) {
                is InvalidPasswordException, NotAuthorizedException -> formState.passwordError.value =
                    it.cause?.localizedMessage

                else -> formState.emailError.value = it.cause?.localizedMessage
            }
        }
    }

    CompositionLocalProvider(
        LocalFormState provides formState
    ) {
        EmailField()
        PasswordField()
        ForgotPasswordButton()
        LogInButton()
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
private fun SignInTitle() {
    Row(
        Modifier.fillMaxWidth()
    ) {
        Text(
            text = stringResource(R.string.sign_in_title),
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
                .testTag(Identifiers.Screens.SignIn.emailField),
            type = TextFieldType.Default,
            value = formState.email.value,
            isError = formState.emailError.value != null,
            supportingText = {
                Text(
                    modifier = Modifier.fillMaxWidth(),
                    text = formState.emailError.value ?: "",
                    color = MaterialTheme.colorScheme.error
                )
            },
            onValueChange = {
                formState.email.value = (it)
                when {
                    isValidEmail(it) || it.isEmpty() -> formState.emailError.value = null
                    !isValidEmail(it) -> formState.emailError.value =
                        context.getString(R.string.error_invalid_email)
                }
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
    val formState = LocalFormState.current
    Row(Modifier.fillMaxWidth()) {
        TextField(
            modifier = Modifier
                .textFieldDefault()
                .testTag(Identifiers.Screens.SignIn.passwordField),
            isError = formState.passwordError.value != null,
            supportingText = {
                Text(
                    modifier = Modifier.fillMaxWidth(),
                    text = formState.passwordError.value ?: "",
                    color = MaterialTheme.colorScheme.error
                )
            },
            type = TextFieldType.Password,
            value = formState.password.value,
            onValueChange = { formState.password.value = it },
        ) {
            Text(
                stringResource(R.string.password_label),
                style = typography(TextVariant.Body)
            )
        }
    }
}

@Composable
private fun ForgotPasswordButton() {
    val navController = LocalUnauthNavController.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.End
    ) {
        Button(
            modifier = Modifier
                .buttonDefault()
                .testTag(Identifiers.Screens.SignIn.forgotPasswordButton),
            type = ButtonType.Ghost,
            onClick = {
                scope.launch {
                    navController.navigate(Screen.ForgotPassword.route)
                    AnalyticsService.track(
                        Click(
                            elementId = Identifiers.Screens.SignIn.forgotPasswordButton,
                            type = ElementType.BUTTON,
                            name = context.getString(R.string.forgot_password)
                        )
                    )
                }
            }
        ) {
            Text(
                text = stringResource(R.string.forgot_password),
                style = typography(TextVariant.Caption)
            )
        }
    }
}

@Composable
private fun LogInButton() {
    val formState = LocalFormState.current
    val authSession: AuthSessionModel = LocalAuthSession.current
    val isSubmitting = authSession.isAuthenticating.collectAsState()
    val (email, password) = formState

    val scope = rememberCoroutineScope()
    Button(
        modifier = Modifier
            .buttonDefault()
            .fillMaxWidth()
            .testTag(Identifiers.Screens.SignIn.submitButton),
        enabled = (
            !isSubmitting.value &&
                email.value.isNotBlank() &&
                password.value.isNotBlank()
            ),
        type = ButtonType.Primary,
        onClick = {
            scope.launch {
                authSession.signIn(email.value, password.value)
            }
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
                    stringResource(R.string.sign_in_title),
                    style = typography(TextVariant.ButtonSmall)
                )
            }
        }
    }
}


@Composable
private fun FreeTrialButton(modifier: Modifier = Modifier) {
    val navController: NavHostController = LocalUnauthNavController.current
    val context = LocalContext.current
    Row(
        modifier = modifier
            .fillMaxWidth(),
        horizontalArrangement = Arrangement.Center
    ) {
        Button(
            modifier = Modifier
                .buttonDefault()
                .testTag(Identifiers.Screens.SignIn.freeTrialButton),
            type = ButtonType.Ghost,
            onClick = {
                AnalyticsService.track(
                    Click(
                        elementId = Identifiers.Screens.SignIn.freeTrialButton,
                        type = ElementType.BUTTON,
                        name = context.getString(R.string.start_free_trial)
                    )
                )
                navController.navigate(Screen.SignUp.route)
            },
        ) {
            Text(
                text = stringResource(R.string.new_to_growthday),
                style = typography(TextVariant.Caption),
                color = MaterialTheme.colorScheme.onSurface
            )
            Text(
                text = stringResource(R.string.start_free_trial),
                style = typography(TextVariant.Caption),
                color = MaterialTheme.colorScheme.primary
            )
        }
    }
}
