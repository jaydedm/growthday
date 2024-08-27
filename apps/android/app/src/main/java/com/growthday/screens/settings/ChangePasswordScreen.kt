package com.growthday.screens.settings

import LocalYouScreenNavController
import ToolBar
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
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
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.amplifyframework.auth.AuthException
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.R
import com.growthday.models.SnackbarManager
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Identifiers
import com.growthday.utils.isValidPassword
import com.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonType
import com.growthday.views.modifiers.TextField
import com.growthday.views.modifiers.TextFieldModifiers.textFieldDefault
import com.growthday.views.modifiers.TextFieldType
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

@Composable
fun ChangePasswordScreen() {
    val youNavController = LocalYouScreenNavController.current
    val authNavController = LocalAuthNavController.current
    var currentPassword by remember { mutableStateOf("") }
    var newPassword by remember { mutableStateOf("") }
    var confirmNewPassword by remember { mutableStateOf("") }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()
    val context = LocalContext.current

    fun validatePasswords() {
        if (!isValidPassword(currentPassword)) {
            errorMessage = "Current password must have at least 8 characters. Choose a mixture of upper and lower case letters, numbers, and symbols."
            return
        }

        if (!isValidPassword(newPassword)) {
            errorMessage = "New password must have at least 8 characters. Choose a mixture of upper and lower case letters, numbers, and symbols."
            return
        }

        if (newPassword != confirmNewPassword) {
            errorMessage = "Passwords do not match"
        }
    }

    fun handleSave() {
        errorMessage = null
        validatePasswords()

        if (errorMessage != null) {
            return
        }

        scope.launch {
            try {
                withContext(Dispatchers.IO) {
                    Amplify.Auth.updatePassword(currentPassword, newPassword)
                }

                withContext(Dispatchers.Main) {
                    youNavController.popBackStack()
                    SnackbarManager.show("Password changed successfully")
                }
            } catch (error: AuthException) {
                errorMessage = error.localizedMessage
            } catch (error: Exception) {
                errorMessage = "Something went wrong. Try again in a few seconds."
            }
        }
    }

    Scaffold(
        topBar = {
            ToolBar(
                isVisible = true,
                title = stringResource(R.string.settings_password_content),
                onBackClick = { youNavController.popBackStack() },
                actions = { ChangePasswordActions(onClick = { handleSave() }) }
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
            if (errorMessage != null) {
                Text(
                    text = errorMessage!!,
                    color = MaterialTheme.colorScheme.error,
                    style = MaterialTheme.typography.bodySmall
                )
            }

            TextField(
                modifier = Modifier
                    .textFieldDefault(),
                type = TextFieldType.Password,
                value = currentPassword,
                isError = false,
                onValueChange = {
                    currentPassword = it
                },
            ) {
                Text(
                    stringResource(R.string.settings_password_current_label),
                    style = typography(TextVariant.Body)
                )
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.End
            ) {
                Button(
                    modifier = Modifier
                        .padding(bottom = 12.dp),
                    type = ButtonType.Ghost,
                    onClick = {
                        scope.launch {
                            authNavController.navigate(Screen.ForgotPassword.route)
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
                        style = typography(TextVariant.Body)
                    )
                }
            }

            TextField(
                modifier = Modifier
                    .textFieldDefault(),
                type = TextFieldType.Password,
                value = newPassword,
                isError = false,
                onValueChange = {
                    newPassword = it
                },
            ) {
                Text(
                    stringResource(R.string.settings_password_new_label),
                    style = typography(TextVariant.Body)
                )
            }

            TextField(
                modifier = Modifier
                    .textFieldDefault(),
                type = TextFieldType.Password,
                value = confirmNewPassword,
                isError = false,
                onValueChange = {
                    confirmNewPassword = it
                },
            ) {
                Text(
                    stringResource(R.string.settings_password_confirm_label),
                    style = typography(TextVariant.Body)
                )
            }
        }
    }
}

@Composable
fun ChangePasswordActions(onClick: () -> Unit) {
    Button(
        onClick = {
            onClick()
        }
    ) {
        Text("Save")
    }
}
