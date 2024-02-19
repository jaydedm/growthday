package com.growthday.growthday.screens

import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.R
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography
import com.growthday.growthday.utils.TestTags
import com.growthday.growthday.views.modifiers.Button
import com.growthday.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.growthday.views.modifiers.ButtonType
import com.growthday.growthday.views.modifiers.TextField
import com.growthday.growthday.views.modifiers.TextFieldModifiers.textFieldDefault
import com.growthday.growthday.views.modifiers.TextFieldType
import kotlinx.coroutines.launch

@Composable
fun SignUpScreen() {
    val focusManager = LocalFocusManager.current

    Box(
        modifier = Modifier
            .testTag(TestTags.Screens.SIGN_UP)
            .fillMaxSize()
            .pointerInput(Unit) {
                detectTapGestures(onTap = { focusManager.clearFocus() })
            },

        contentAlignment = Alignment.Center
    ) {
        SignUpForm()
    }
}

@Composable
fun SignUpForm() {
    // TODO: Validate all fields
    // TODO: Error messages
    // TODO: Combine signIn/signUp form

    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp)
    ) {
        EmailField(email) { email = it }
        PasswordField(password) { password = it }
        SignUpButton(email, password)
    }
}

@Composable
private fun EmailField(email: String, onValueChange: (String) -> Unit) {
    TextField(
        value = email,
        onValueChange = onValueChange,
        modifier = Modifier
            .textFieldDefault()
            .testTag(TestTags.Inputs.SIGN_UP_EMAIL),
        type = TextFieldType.Default
    ) {
        Text(
            stringResource(R.string.email_label),
            style = typography(TextVariant.Body)
        )
    }
}

@Composable
private fun PasswordField(password: String, onValueChange: (String) -> Unit) {
    TextField(
        modifier = Modifier
            .textFieldDefault()
            .testTag(TestTags.Inputs.SIGN_UP_PASSWORD),
        type = TextFieldType.Password,
        value = password,
        onValueChange = onValueChange
    ) {
        Text(
            stringResource(R.string.password_label),
            style = typography(TextVariant.Body)
        )
    }
}

@Composable
fun SignUpButton(email: String, password: String) {
    val scope = rememberCoroutineScope()
    val authSessionModel: AuthSessionModel = LocalAuthSession.current
    Button(
        onClick = { scope.launch { authSessionModel.signUp(email, password) } },
        modifier = Modifier
            .buttonDefault()
            .fillMaxWidth(),
        type = ButtonType.Primary
    ) {
        Text(
            stringResource(R.string.sign_up),
            style = typography(TextVariant.ButtonSmall)
        )
    }
}
