package com.growthday.growthday.screens

import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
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
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.res.vectorResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import androidx.navigation.NavHostController
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.R
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.navigation.Destination
import com.growthday.growthday.navigation.LocalUnauthNavController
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
// TODO: Validate all fields
// TODO: Error messages
// TODO: enable scroll on landscape view
fun SignInScreen() {
    val focusManager = LocalFocusManager.current
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    Box(
        modifier = Modifier
            .fillMaxSize()
            .pointerInput(Unit) {
                detectTapGestures(onTap = { focusManager.clearFocus() })
            }
            .testTag(TestTags.Screens.SIGN_IN),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .padding(horizontal = 16.dp),
        ) {
            SignInTitle()
            EmailField(email) { email = it }
            PasswordField(password) { password = it }
            ForgotPasswordButton()
            LogInButton(email, password)
            SsoDivider()
            SsoButton(
                iconId = R.drawable.ic_sso_google,
                buttonTextId = R.string.continue_with_google
            )
            Spacer(modifier = Modifier.height(16.dp))
            SsoButton(
                iconId = R.drawable.ic_sso_facebook,
                buttonTextId = R.string.continue_with_facebook
            )
        }
        FreeTrialButton(modifier = Modifier.align(Alignment.BottomCenter))
    }
}

@Composable
private fun SignInTitle() {
    Text(
        text = stringResource(R.string.sign_in_title),
        style = typography(TextVariant.Heading2),
        modifier = Modifier.padding(horizontal = 16.dp)
    )
}

@Composable
private fun EmailField(email: String, onValueChange: (String) -> Unit) {
    TextField(
        value = email,
        onValueChange = onValueChange,
        type = TextFieldType.Default,
        modifier = Modifier
            .textFieldDefault()
            .testTag(TestTags.Inputs.SIGN_IN_EMAIL)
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
        value = password,
        onValueChange = onValueChange,
        type = TextFieldType.Password,
        modifier = Modifier
            .textFieldDefault()
            .testTag(TestTags.Inputs.SIGN_IN_PASSWORD)
    ) {
        Text(
            stringResource(R.string.password_label),
            style = typography(TextVariant.Body)
        )
    }
}

@Composable
private fun ForgotPasswordButton() {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.End
    ) {
        Button(
            modifier = Modifier.buttonDefault(),
            type = ButtonType.Ghost,
            onClick = { /*TODO*/ }
        ) {
            Text(
                text = stringResource(R.string.forgot_password),
                style = typography(TextVariant.Caption)
            )
        }
    }
}

@Composable
private fun LogInButton(email: String, password: String) {
    val authSessionModel: AuthSessionModel = LocalAuthSession.current
    val scope = rememberCoroutineScope()
    Button(
        modifier = Modifier
            .buttonDefault()
            .fillMaxWidth()
            .testTag(TestTags.Buttons.SIGN_IN_BUTTON),
        type = ButtonType.Primary,
        onClick = { scope.launch { authSessionModel.signIn(email, password) } },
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
            .padding(horizontal = 24.dp, vertical = 30.dp),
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
private fun SsoButton(iconId: Int, buttonTextId: Int) {
    Button(
        onClick = { /*TODO*/ },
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
            text = stringResource(buttonTextId),
            style = typography(TextVariant.ButtonSmall),
            color = MaterialTheme.colorScheme.onBackground
        )
    }
}

@Composable
private fun FreeTrialButton(modifier: Modifier = Modifier) {
    val navController: NavHostController = LocalUnauthNavController.current
    Row(
        modifier = modifier
            .fillMaxWidth(),
        horizontalArrangement = Arrangement.Center
    ) {
        Button(
            modifier = Modifier
                .buttonDefault()
                .testTag(TestTags.Buttons.FREE_TRIAL_BUTTON),
            onClick = { navController.navigate(Destination.SignUp.route) },
            type = ButtonType.Ghost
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
