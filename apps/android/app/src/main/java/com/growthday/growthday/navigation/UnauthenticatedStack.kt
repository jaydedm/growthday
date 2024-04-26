package com.growthday.growthday.navigation

import android.os.Bundle
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.ExitTransition
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.ArrowBack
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
import com.growthday.growthday.R
import com.growthday.growthday.screens.ForgotPasswordScreen
import com.growthday.growthday.screens.PasswordChangeCompleteScreen
import com.growthday.growthday.screens.ResetPasswordScreen
import com.growthday.growthday.screens.SignInScreen
import com.growthday.growthday.screens.SignUpScreen
import com.growthday.growthday.screens.WelcomeScreen
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.utils.Identifiers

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

    navController.addOnDestinationChangedListener { _: NavController,
                                                    navDestination: NavDestination,
                                                    _: Bundle? ->
        navDestination.route?.let { AnalyticsService.screen(it) }
    }

    CompositionLocalProvider(
        LocalUnauthNavController provides navController,
        LocalForgotPasswordState provides remember { ForgotPasswordState() },
        LocalLogoOffset provides remember { mutableStateOf(0.dp) },
    ) {
        Scaffold(
            topBar = { UnauthenticatedAppBar() }
        ) { paddingValues ->
            NavHost(
                modifier = Modifier
                    .testTag(Identifiers.Nav.UnauthenticatedStack.title)
                    .padding(paddingValues),
                navController = navController,
                exitTransition = { ExitTransition.None },
                startDestination = Screen.Welcome.route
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
        modifier
            .fillMaxWidth()
            .height(140.dp)
            .padding(horizontal = 16.dp)
    ) {
        Box(
            modifier = Modifier
                .weight(.2f)
                .fillMaxHeight(),
            contentAlignment = Alignment.CenterStart
        ) {
            BackNavButton()
        }
        Box(
            modifier = Modifier
                .weight(.6f)
                .fillMaxHeight(),
            contentAlignment = Alignment.BottomCenter
        ) {
            GrowthDayLogo()
        }
        Spacer(
            modifier = Modifier
                .weight(.2f)
        )
    }
}

@Composable
private fun BackNavButton() {
    val navController = LocalUnauthNavController.current
    val backStackEntry by navController.currentBackStackEntryAsState()
    val canPop = backStackEntry != null && navController.previousBackStackEntry != null
    AnimatedVisibility(
        visible = canPop,
        enter = expandVertically(),
        exit = shrinkVertically()
    ) {
        IconButton(
            modifier = Modifier.testTag(Identifiers.Nav.UnauthenticatedStack.backNavButton),
            onClick = {
                navController.popBackStack()
            }
        ) {
            Icon(
                imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                contentDescription = stringResource(R.string.back_nav_content_desc)
            )
        }
    }
}

@Composable
private fun GrowthDayLogo() {
    val logoVerticalOffset = LocalLogoOffset.current
    val animatedOffsetY by animateDpAsState(targetValue = logoVerticalOffset.value)
    Image(
        modifier = Modifier
            .fillMaxWidth()
            .size(width = 242.dp, height = 40.dp)
            .offset(y = animatedOffsetY),
        painter = painterResource(id = R.drawable.logo_growthday),
        contentDescription = stringResource(R.string.logo_content_description),
    )
}
