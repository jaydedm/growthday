package com.growthday.growthday.screens

import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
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
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.navigation.NavHostController
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.R
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.navigation.Destination
import com.growthday.growthday.utils.TestTags
import kotlinx.coroutines.launch

@Composable
fun SignInScreen(navController: NavHostController) {
    val focusManager = LocalFocusManager.current
    Box(
        modifier = Modifier
            .fillMaxSize()
            .pointerInput(Unit) {
                detectTapGestures(onTap = { focusManager.clearFocus() })
            }
            .testTag(TestTags.Screens.SIGN_IN),
        contentAlignment = Alignment.Center
    ) {
        SignInForm(navController)
    }
}

@Composable
fun SignInForm(navController: NavHostController) {
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }

    // TODO: Validate all fields
    // TODO: Error messages
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        SignInTitle()
        EmailField(email) { email = it }
        PasswordField(password) { password = it }
        SignInButtons(email, password, navController)
    }
}

@Composable
fun SignInTitle() {
    Text(
        text = stringResource(R.string.auth_sign_in_title),
        style = MaterialTheme.typography.titleSmall
    )
}

@Composable
private fun EmailField(email: String, onValueChange: (String) -> Unit) {
    OutlinedTextField(
        singleLine = true,
        value = email,
        onValueChange = onValueChange,
        label = { Text(stringResource(R.string.auth_sign_in_email_label)) },
        colors = OutlinedTextFieldDefaults.colors(
            unfocusedContainerColor = MaterialTheme.colorScheme.background,
            focusedBorderColor = MaterialTheme.colorScheme.tertiary,
            focusedLabelColor = MaterialTheme.colorScheme.tertiary,
            focusedTextColor = MaterialTheme.colorScheme.onSurface,
            cursorColor = MaterialTheme.colorScheme.onSurface
        ),
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp)
            .testTag(TestTags.Inputs.SIGN_IN_EMAIL)
    )
}

@Composable
private fun PasswordField(password: String, onValueChange: (String) -> Unit) {
    OutlinedTextField(
        singleLine = true,
        value = password,
        visualTransformation = PasswordVisualTransformation(),
        colors = OutlinedTextFieldDefaults.colors(
            unfocusedContainerColor = MaterialTheme.colorScheme.background,
            focusedBorderColor = MaterialTheme.colorScheme.tertiary,
            focusedLabelColor = MaterialTheme.colorScheme.tertiary,
            focusedTextColor = MaterialTheme.colorScheme.onSurface,
            cursorColor = MaterialTheme.colorScheme.onSurface
        ),
        onValueChange = onValueChange,
        label = { Text(stringResource(R.string.auth_sign_in_password_label)) },
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp)
            .testTag(TestTags.Inputs.SIGN_IN_PASSWORD)
    )
}

@Composable
fun SignInButtons(email: String, password: String, navController: NavHostController) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp),
        horizontalArrangement = Arrangement.Center
    ) {
        SignInButton(email, password)
        RegisterButton(navController)
    }
}

@Composable
fun SignInButton(email: String, password: String) {
    val authSessionModel: AuthSessionModel = LocalAuthSession.current
    val scope = rememberCoroutineScope()
    Button(
        onClick = { scope.launch { authSessionModel.signIn(email, password) } },
        modifier = Modifier
            .padding(end = 8.dp)
            .testTag(TestTags.Buttons.SIGN_IN_BUTTON)
    ) {
        Text(stringResource(R.string.auth_sign_in_submit))
    }
}

@Composable
fun RegisterButton(navController: NavHostController) {
    Button(
        onClick = { navController.navigate(Destination.SignUp.route) },
        modifier = Modifier
            .padding(start = 8.dp)
            .testTag(TestTags.Nav.REGISTER_BUTTON)
    ) {
        Text(stringResource(R.string.auth_sign_up_submit))
    }
}