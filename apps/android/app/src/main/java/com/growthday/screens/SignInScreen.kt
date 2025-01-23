package com.growthday.screens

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
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.navigation.NavHostController
import aws.sdk.kotlin.services.cognitoidentityprovider.model.NotAuthorizedException
import com.amplifyframework.auth.cognito.exceptions.service.InvalidPasswordException
import com.amplifyframework.auth.cognito.exceptions.service.UserLambdaValidationException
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
import com.growthday.views.modifiers.Button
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
    val passwordError: MutableState<String?> = mutableStateOf(null),
)

private val LocalFormState = compositionLocalOf { SignInState() }

@Composable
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
            .imePadding()
            .testTag(Identifiers.Screens.SignIn.title),
    ) {
        Column(
            modifier = Modifier
                .verticalScroll(rememberScrollState())
                .padding(vertical = 16.dp)
        ) {
            BackNavButton()
            SignInTitle()
            Spacer(modifier = Modifier.height(4.dp))
            CreateAccountButton()
            Spacer(modifier = Modifier.height(24.dp))
            SignInForm()
        }
    }
}

@Composable
private fun SignInTitle() {
    Text(
        text = stringResource(R.string.sign_in_title),
        style = typography(TextVariant.Heading1),
    )
}

@Composable
private fun SignInForm() {
    val formState = remember { SignInState() }
    val authSessionModel: AuthSessionModel = LocalAuthSession.current
    val authError = authSessionModel.error.collectAsState()
    val context = LocalContext.current

    LaunchedEffect(authError.value) {
        authError.value?.let {
            when (it) {
                is InvalidPasswordException, NotAuthorizedException -> formState.passwordError.value =
                    it.cause?.localizedMessage

                is UserLambdaValidationException -> {
                    if (it.recoverySuggestion.contains("401")) {
                        formState.passwordError.value =
                            context.getString(R.string.incorrect_username_or_password)
                    }
                }

                else -> formState.emailError.value = it.cause?.localizedMessage
            }
        }
    }

    CompositionLocalProvider(LocalFormState provides formState) {
        EmailField()
        PasswordField()
        ForgotPasswordButton()
        LogInButton()
    }
}

@Composable
private fun EmailField() {
    val context = LocalContext.current
    val formState = LocalFormState.current
    Row(Modifier.fillMaxWidth()) {
        val element = Identifiers.Screens.SignIn.emailField
        TextField(
            modifier = Modifier
                .onFocusChanged {
                    if (it.isFocused) {
                        AnalyticsService.track(
                            Click(
                                elementId = element,
                                type = ElementType.TEXT,
                                name = "Email Address"
                            )
                        )
                    }
                }
                .textFieldDefault()
                .testTag(element),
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
        modifier = Modifier
            .fillMaxWidth()
            .testTag(Identifiers.Screens.SignIn.forgotPasswordButton),
        horizontalArrangement = Arrangement.End
    ) {
        Text(
            text = stringResource(R.string.forgot_password),
            style = typography(TextVariant.CaptionSemiBold),
            color = getHighLightColor(),
            modifier = Modifier.clickable {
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
        )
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
            .padding(vertical = 24.dp)
            .height(45.dp)
            .fillMaxWidth()
            .testTag(Identifiers.Screens.SignIn.submitButton)
            .semantics { contentDescription = "Submit Sign In Form" },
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
                    modifier = Modifier.size(20.dp),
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
private fun CreateAccountButton() {
    val navController: NavHostController = LocalUnauthNavController.current
    val context = LocalContext.current

    Row(modifier = Modifier.testTag(Identifiers.Screens.SignIn.freeTrialButton)) {
        Text(
            text = stringResource(R.string.new_to_growthday),
            style = typography(TextVariant.BodySmall),
            color = MaterialTheme.colorScheme.onSurface
        )
        Spacer(modifier = Modifier.width(4.dp))
        Text(
            text = stringResource(R.string.create_new_account),
            style = typography(TextVariant.BodySmall).copy(
                textDecoration = TextDecoration.Underline
            ),
            color = getHighLightColor(),
            modifier = Modifier.clickable {
                AnalyticsService.track(
                    Click(
                        elementId = Identifiers.Screens.SignIn.freeTrialButton,
                        type = ElementType.BUTTON,
                        name = context.getString(R.string.start_free_trial)
                    )
                )
                navController.navigate(Screen.SignUp.route)
            }
        )
    }
}
