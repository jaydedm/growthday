package com.growthday.navigation

import android.os.Bundle
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import androidx.navigation.NavDestination
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.growthday.R
import com.growthday.screens.ForgotPasswordScreen
import com.growthday.screens.PasswordChangeCompleteScreen
import com.growthday.screens.ResetPasswordScreen
import com.growthday.screens.SignInScreen
import com.growthday.screens.SignUpScreen
import com.growthday.screens.WelcomeScreen
import com.growthday.services.analytics.AnalyticsService
import com.growthday.utils.Identifiers

data class ForgotPasswordState(
    val verificationEmailAddress: MutableState<String> = mutableStateOf(""),
    val newPassword: MutableState<String> = mutableStateOf(""),
    val confirmNewPassword: MutableState<String> = mutableStateOf("")
)

val LocalForgotPasswordState = compositionLocalOf { ForgotPasswordState() }
val LocalLogoOffset = compositionLocalOf<MutableState<Dp>> { error("No logo offset provided") }
val LocalUnauthNavController =
    compositionLocalOf<NavHostController> { error("No Unauthenticated Nav Controller provided") }


/**
 * Builds content that should be displayed to an unauthenticated user.
 * Right now just Sign in / Sign up
 * */
@Composable
fun UnauthenticatedStack() {
    val navController = rememberNavController()

    navController.addOnDestinationChangedListener { _: NavController, navDestination: NavDestination, _: Bundle? ->
        navDestination.route?.let { AnalyticsService.screen(it) }
    }

    CompositionLocalProvider(
        LocalUnauthNavController provides navController,
        LocalForgotPasswordState provides remember { ForgotPasswordState() },
        LocalLogoOffset provides remember { mutableStateOf(0.dp) },
    ) {
        Scaffold(
            topBar = { UnauthenticatedAppBar() },
            modifier = Modifier.statusBarsPadding()
        ) { paddingValues ->
            NavHost(modifier = Modifier
                .testTag(Identifiers.Nav.UnauthenticatedStack.title)
                .padding(paddingValues), navController = navController, enterTransition = { ->
                fadeIn()
            }, exitTransition = { fadeOut() }, startDestination = Screen.Welcome.route
            ) {
                composable(
                    route = Screen.Welcome.route,
                    enterTransition = { ->
                        slideInHorizontally(initialOffsetX = { -it }) + fadeIn()
                    },
                    exitTransition = {
                        slideOutHorizontally(targetOffsetX = { -it }) + fadeOut()
                    }
                ) { WelcomeScreen() }
                composable(
                    Screen.SignIn.route
                ) { SignInScreen() }
                composable(Screen.SignUp.route) { SignUpScreen() }
                composable(Screen.ForgotPassword.route) { ForgotPasswordScreen() }
                composable(Screen.ResetPassword.route) { ResetPasswordScreen() }
                composable(Screen.PasswordChangeComplete.route) { PasswordChangeCompleteScreen() }
            }
        }
    }
}

@Composable
private fun UnauthenticatedAppBar(
    modifier: Modifier = Modifier
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
        modifier = modifier
            .fillMaxWidth()
            .height(75.dp)
            .padding(horizontal = 16.dp)
    ) {
        Box(
            modifier = Modifier
                .width(35.dp)
                .height(40.dp),
            contentAlignment = Alignment.CenterStart
        ) {
            BackNavButton()
        }
        GrowthDayLogo()
        Spacer(Modifier.width(35.dp))
    }
}

@Composable
private fun BackNavButton() {
    val navController = LocalUnauthNavController.current
    val backStackEntry by navController.currentBackStackEntryAsState()
    val canPop = backStackEntry != null && navController.previousBackStackEntry != null
    AnimatedVisibility(
        visible = canPop, enter = slideInHorizontally(), exit = fadeOut()
    ) {
        IconButton(modifier = Modifier.testTag(Identifiers.Nav.UnauthenticatedStack.backNavButton),
            onClick = {
                navController.popBackStack()
            }) {
            Icon(
                imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                contentDescription = stringResource(R.string.back_nav_content_desc)
            )
        }
    }
}

@Composable
private fun GrowthDayLogo() {
    Image(
        modifier = Modifier.height(40.dp),
        painter = painterResource(id = R.drawable.logo_growthday),
        contentDescription = stringResource(R.string.logo_content_description),
    )
}
