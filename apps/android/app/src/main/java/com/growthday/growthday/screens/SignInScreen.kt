package com.growthday.growthday.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Divider
import androidx.compose.material3.Icon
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.res.vectorResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import androidx.navigation.NavHostController
import com.amplifyframework.auth.cognito.exceptions.service.InvalidPasswordException
import com.growthday.growthday.LocalAnalyticsService
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.R
import com.growthday.growthday.models.AuthSessionModel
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
    Box(
        modifier = Modifier
            .screenDefault()
            .testTag(TestTags.Screens.SIGN_IN),
        contentAlignment = Alignment.Center,
    ) {
        Column(
            modifier = Modifier
                .fillMaxHeight(),
        ) {
            Spacer(Modifier.padding(vertical = 40.dp))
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
    CompositionLocalProvider(
        LocalFormState provides remember {
            SignInState()
        }
    ) {
        EmailField()
        PasswordField()
        ForgotPasswordButton()
        LogInButton()
    }
    SsoDivider()
    SsoButton(
        iconId = R.drawable.ic_sso_google,
        buttonTextId = R.string.continue_with_google,
        elementId = TestTags.Buttons.GOOGLE_SSO_BUTTON
    )
    Spacer(modifier = Modifier.height(8.dp))
    SsoButton(
        iconId = R.drawable.ic_sso_facebook,
        buttonTextId = R.string.continue_with_facebook,
        elementId = TestTags.Buttons.FACEBOOK_SSO_BUTTON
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
                .testTag(TestTags.Inputs.EMAIL),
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
                .testTag(TestTags.Inputs.PASSWORD),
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
    val analytics = LocalAnalyticsService.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.End
    ) {
        Button(
            modifier = Modifier
                .buttonDefault()
                .testTag(TestTags.Buttons.FORGOT_PASSWORD),
            type = ButtonType.Ghost,
            onClick = {
                scope.launch {
                    navController.navigate(Screen.ForgotPassword.route)
                    analytics.track(
                        AnalyticsEvent.Click,
                        ClickProperties(
                            id = TestTags.Buttons.FORGOT_PASSWORD,
                            type = ElementType.BUTTON,
                            parentId = TestTags.Screens.SIGN_IN,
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
    val (email, password, emailError, passwordError) = LocalFormState.current
    val authSession: AuthSessionModel = LocalAuthSession.current
    val analytics = LocalAnalyticsService.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    Button(
        modifier = Modifier
            .buttonDefault()
            .fillMaxWidth()
            .testTag(TestTags.Buttons.SIGN_IN),
        enabled = (
            email.value.isNotBlank() &&
                password.value.isNotBlank()
            ),
        type = ButtonType.Primary,
        onClick = {
            scope.launch {
                val error = authSession.signIn(email.value, password.value)
                when (error) {
                    null -> {
                        analytics.track(
                            AnalyticsEvent.Click,
                            ClickProperties(
                                id = TestTags.Buttons.SIGN_IN,
                                parentId = TestTags.Screens.SIGN_IN,
                                type = ElementType.BUTTON,
                                name = context.getString(R.string.sign_in)
                            )
                        )
                        emailError.value = null
                        passwordError.value = null
                    }

                    is InvalidPasswordException -> passwordError.value =
                        error.cause?.localizedMessage

                    else -> emailError.value = error.cause?.localizedMessage
                }
            }
        },
    ) {
        Text(
            text = stringResource(id = R.string.sign_in_title),
            style = typography(TextVariant.ButtonSmall)
        )
    }
}

@Composable
private fun SsoDivider() {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 24.dp, vertical = 20.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Divider(
            modifier = Modifier.weight(1f),
            thickness = 1.dp
        )
        Box(modifier = Modifier.padding(horizontal = 8.dp)) {
            Text(
                text = stringResource(R.string.or),
                style = TextStyle(
                    color = MaterialTheme.colorScheme.onSurface
                )
            )
        }
        Divider(
            modifier = Modifier.weight(1f),
            thickness = 1.dp
        )
    }
}

@Composable
private fun SsoButton(iconId: Int, buttonTextId: Int, elementId: String) {
    val scope = rememberCoroutineScope()
    val analytics = LocalAnalyticsService.current
    val buttonText = stringResource(buttonTextId)
    Button(
        onClick = {
            scope.launch {
                analytics.track(
                    AnalyticsEvent.Click,
                    ClickProperties(
                        id = elementId,
                        parentId = TestTags.Screens.SIGN_IN,
                        type = ElementType.BUTTON,
                        name = buttonText
                    )
                )
            }
        },
        modifier = Modifier
            .buttonDefault()
            .fillMaxWidth(),
        type = ButtonType.Secondary
    ) {
        Icon(
            imageVector = ImageVector.vectorResource(iconId),
            contentDescription = null,
            tint = Color.Unspecified,
            modifier = Modifier.size(24.dp)
        )
        Spacer(modifier = Modifier.width(8.dp))
        Text(
            text = buttonText,
            style = typography(TextVariant.ButtonSmall),
            color = MaterialTheme.colorScheme.onBackground
        )
    }
}

@Composable
private fun FreeTrialButton(modifier: Modifier = Modifier) {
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
                .testTag(TestTags.Buttons.FREE_TRIAL),
            type = ButtonType.Ghost,
            onClick = {
                analytics.track(
                    AnalyticsEvent.Click,
                    ClickProperties(
                        id = TestTags.Buttons.FREE_TRIAL,
                        parentId = TestTags.Screens.SIGN_IN,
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
