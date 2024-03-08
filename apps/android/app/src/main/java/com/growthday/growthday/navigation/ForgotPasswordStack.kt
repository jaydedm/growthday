package com.growthday.growthday.navigation

import androidx.compose.animation.ExitTransition
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.growthday.growthday.screens.ForgotPasswordScreen
import com.growthday.growthday.screens.PasswordChangeCompleteScreen
import com.growthday.growthday.screens.ResetPasswordScreen
import com.growthday.growthday.utils.TestTags

data class ForgotPasswordStackState(
    val verificationEmailAddress: MutableState<String> = mutableStateOf(""),
    val newPassword: MutableState<String> = mutableStateOf(""),
    val confirmNewPassword: MutableState<String> = mutableStateOf("")
)

val LocalForgotPasswordNavController =
    compositionLocalOf<NavHostController> { error("No forgot password nav controller provided") }
val LocalForgotPasswordStackState = compositionLocalOf { ForgotPasswordStackState() }

@Composable
fun ForgotPasswordStack() {
    val navController = rememberNavController()
    CompositionLocalProvider(
        LocalForgotPasswordNavController provides navController,
        LocalForgotPasswordStackState provides remember { ForgotPasswordStackState() },
    ) {
        NavHost(
            modifier = Modifier
                .testTag(TestTags.Nav.UNAUTH_STACK),
            navController = navController,
            exitTransition = { ExitTransition.None },
            route = NavStack.ForgotPassword.route,
            startDestination = Screen.ForgotPassword.route
        ) {
            composable(Screen.ForgotPassword.route) { ForgotPasswordScreen() }
            composable(Screen.ResetPassword.route) { ResetPasswordScreen() }
            composable(Screen.PasswordChangeComplete.route) { PasswordChangeCompleteScreen() }
        }
    }
}
