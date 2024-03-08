package com.growthday.growthday.navigation

import androidx.compose.animation.ExitTransition
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.CenterAlignedTopAppBar
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.growthday.growthday.R
import com.growthday.growthday.screens.ForgotPasswordScreen
import com.growthday.growthday.screens.PasswordChangeCompleteScreen
import com.growthday.growthday.screens.ResetPasswordScreen
import com.growthday.growthday.screens.SignInScreen
import com.growthday.growthday.screens.SignUpScreen
import com.growthday.growthday.utils.TestTags

data class ForgotPasswordState(
    val verificationEmailAddress: MutableState<String> = mutableStateOf(""),
    val newPassword: MutableState<String> = mutableStateOf(""),
    val confirmNewPassword: MutableState<String> = mutableStateOf("")
)

val LocalForgotPasswordState = compositionLocalOf { ForgotPasswordState() }

/**
 * Builds content that should be displayed to an unauthenticated user.
 * Right now just Sign in / Sign up
 * */
@Composable
fun UnauthenticatedStack() {
    val navController = rememberNavController()

    CompositionLocalProvider(
        LocalUnauthNavController provides navController,
        LocalForgotPasswordState provides remember { ForgotPasswordState() }
    ) {
        Scaffold(
            topBar = { UnauthenticatedAppBar() }
        ) { paddingValues ->
            NavHost(
                modifier = Modifier
                    .testTag(TestTags.Nav.UNAUTH_STACK)
                    .padding(paddingValues),
                navController = navController,
                exitTransition = { ExitTransition.None },
                startDestination = Screen.SignIn.route
            ) {
                composable(Screen.SignIn.route) { SignInScreen() }
                composable(Screen.SignUp.route) { SignUpScreen() }
                composable(Screen.ForgotPassword.route) { ForgotPasswordScreen() }
                composable(Screen.ResetPassword.route) { ResetPasswordScreen() }
                composable(Screen.PasswordChangeComplete.route) { PasswordChangeCompleteScreen() }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun UnauthenticatedAppBar(
    modifier: Modifier = Modifier
) {
    CenterAlignedTopAppBar(
        modifier = modifier.padding(horizontal = 16.dp),
        colors = TopAppBarDefaults.topAppBarColors(
            containerColor = MaterialTheme.colorScheme.background,
            titleContentColor = MaterialTheme.colorScheme.onPrimary,
        ),
        title = {
            Image(
                modifier = modifier
                    .fillMaxWidth()
                    .size(width = 242.dp, height = 40.dp),
                painter = painterResource(id = R.drawable.logo_growthday),
                contentDescription = stringResource(R.string.logo_content_description),
            )
        },
    )
}

val LocalUnauthNavController =
    compositionLocalOf<NavHostController> { error("No AuthSessionModel provided") }
