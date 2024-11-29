package com.growthday.screens.settings

import ToolBar
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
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
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.amplifyframework.auth.AuthUserAttribute
import com.amplifyframework.auth.AuthUserAttributeKey
import com.amplifyframework.auth.result.step.AuthUpdateAttributeStep
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.LocalAuthSession
import com.growthday.R
import com.growthday.models.SnackbarManager
import com.growthday.navigation.LocalAuthNavController
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.isValidEmail
import com.growthday.views.modifiers.TextField
import com.growthday.views.modifiers.TextFieldModifiers.textFieldDefault
import com.growthday.views.modifiers.TextFieldType
import kotlinx.coroutines.launch

@Composable
fun ChangeEmailScreen() {
    val youNavController = LocalAuthNavController.current
    val authSession = LocalAuthSession.current
    var email by remember { mutableStateOf("") }
    var confirmationCode by remember { mutableStateOf("") }
    var buttonTitle by remember { mutableStateOf("Save") }
    var isEmailConfirmationSent by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    suspend fun sendConfirmationCode() {
        val emailAttribute = AuthUserAttribute(AuthUserAttributeKey.email(), email)
        val response = Amplify.Auth.updateUserAttribute(emailAttribute)

        if (response.nextStep.updateAttributeStep == AuthUpdateAttributeStep.CONFIRM_ATTRIBUTE_WITH_CODE) {
            isEmailConfirmationSent = true
            buttonTitle = "Confirm"
        }
    }

    suspend fun confirmEmail() {
        Amplify.Auth.confirmUserAttribute(AuthUserAttributeKey.email(), confirmationCode)
        authSession.email.postValue(email)
        youNavController.popBackStack()
        SnackbarManager.show("Email changed successfully")
    }

    fun handleSave() {
        errorMessage = null
        val isEmailValid = isValidEmail(email)

        if (!isEmailValid) {
            errorMessage = "Please enter a valid email address"
            return
        }

        scope.launch {
            if (!isEmailConfirmationSent) {
                sendConfirmationCode()
            } else {
                confirmEmail()
            }
        }
    }

    Scaffold(
        topBar = {
            ToolBar(
                isVisible = true,
                title = stringResource(R.string.settings_email_title),
                onBackClick = { youNavController.popBackStack() },
                actions = {
                    ChangeEmailActions(
                        buttonTitle = buttonTitle,
                        onClick = { handleSave() })
                }
            )
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .padding(top = innerPadding.calculateTopPadding())
                .padding(horizontal = 16.dp)
                .fillMaxSize(),
            horizontalAlignment = Alignment.Start
        ) {
            if (!isEmailConfirmationSent) {
                TextField(
                    modifier = Modifier
                        .textFieldDefault(),
                    type = TextFieldType.Default,
                    value = email,
                    isError = false,
                    onValueChange = {
                        email = it
                        when {
                            isValidEmail(it) || it.isEmpty() -> errorMessage = null
                            !isValidEmail(it) -> errorMessage =
                                context.getString(R.string.error_invalid_email)
                        }
                    },
                ) {
                    Text(
                        stringResource(R.string.email_label),
                        style = typography(TextVariant.Body)
                    )
                }
            } else {
                TextField(
                    modifier = Modifier
                        .textFieldDefault(),
                    type = TextFieldType.Default,
                    value = confirmationCode,
                    supportingText = {
                        Text(
                            modifier = Modifier.fillMaxWidth(),
                            text = stringResource(id = R.string.settings_email_confirmation_code_supporting_text),
                        )
                    },
                    isError = false,
                    onValueChange = { confirmationCode = it },
                ) {
                    Text(
                        stringResource(R.string.settings_email_confirmation_code_label),
                        style = typography(TextVariant.Body)
                    )
                }
            }

            if (errorMessage != null) {
                Text(
                    text = errorMessage!!,
                    color = MaterialTheme.colorScheme.error,
                    style = MaterialTheme.typography.bodySmall
                )
            }
        }
    }
}

@Composable
private fun ChangeEmailActions(buttonTitle: String, onClick: () -> Unit) {
    Button(
        onClick = {
            onClick()
        }
    ) {
        Text(buttonTitle)
    }
}



