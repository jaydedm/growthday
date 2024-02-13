package com.growthday.growthday.screens

import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.material3.TextField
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
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.navigation.NavHostController
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.R
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.navigation.Destination
import com.growthday.growthday.utils.TestTags
import kotlinx.coroutines.launch

@Composable
fun SignUpScreen(navController: NavHostController) {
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
        SignUpForm(navController)
    }
}

@Composable
fun SignUpForm(navController: NavHostController) {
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
        SignUpButtons(email, password, navController)
    }
}

@Composable
private fun EmailField(email: String, onValueChange: (String) -> Unit) {
    TextField(
        value = email,
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
        onValueChange = { onValueChange(it) },
        label = { Text(stringResource(R.string.auth_sign_up_email_label)) },
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp)
            .testTag(TestTags.Inputs.SIGN_UP_EMAIL)
    )
}

@Composable
private fun PasswordField(password: String, onValueChange: (String) -> Unit) {
    TextField(
        value = password,
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
        onValueChange = { onValueChange(it) },
        label = { Text(stringResource(R.string.auth_sign_up_password_label)) },
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp)
            .testTag(TestTags.Inputs.SIGN_UP_PASSWORD)
    )
}

@Composable
fun SignUpButtons(email: String, password: String, navController: NavHostController) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp),
        horizontalArrangement = Arrangement.Center
    ) {
        SignUpButton(email, password)
        BackToSignInButton(navController)
    }
}

@Composable
fun SignUpButton(email: String, password: String) {
    val scope = rememberCoroutineScope()
    val authSessionModel: AuthSessionModel = LocalAuthSession.current
    Button(
        onClick = { scope.launch { authSessionModel.signUp(email, password) } },
        modifier = Modifier
            .padding(end = 8.dp)
            .testTag(TestTags.Buttons.SIGN_UP_SUBMIT)
    ) {
        Text(stringResource(R.string.auth_sign_up_submit))
    }
}

@Composable
fun BackToSignInButton(navController: NavHostController) {
    Button(
        onClick = { navController.navigate(Destination.SignIn.route) },
        modifier = Modifier
            .padding(start = 8.dp)
            .testTag(TestTags.Nav.BACK_TO_SIGN_IN)
    ) {
        Text(stringResource(R.string.auth_back_to_sign_in))
    }
}