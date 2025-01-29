package com.growthday.navigation

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBackIos
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.datadog.android.compose.ExperimentalTrackingApi
import com.datadog.android.compose.NavigationViewTrackingEffect
import com.growthday.R
import com.growthday.extensions.handleDeeplinkPath
import com.growthday.models.UnauthenticatedViewModel
import com.growthday.screens.ForgotPasswordScreen
import com.growthday.screens.PasswordChangeCompleteScreen
import com.growthday.screens.ResetPasswordScreen
import com.growthday.screens.SignInScreen
import com.growthday.screens.SignUpScreen
import com.growthday.screens.WelcomeScreen
import com.growthday.services.analytics.TrackScreenEvents
import com.growthday.utils.DeepLinkHandler
import com.growthday.utils.Identifiers

data class ForgotPasswordState(
    val verificationEmailAddress: MutableState<String> = mutableStateOf(""),
    val newPassword: MutableState<String> = mutableStateOf(""),
    val confirmNewPassword: MutableState<String> = mutableStateOf(""),
)

val LocalForgotPasswordState = compositionLocalOf { ForgotPasswordState() }
val LocalUnauthNavController =
    compositionLocalOf<NavHostController> { error("No Unauthenticated Nav Controller provided") }

@OptIn(ExperimentalTrackingApi::class)
@Composable
fun UnauthenticatedStack(
    viewModel: UnauthenticatedViewModel = hiltViewModel()
) {
    val navController = rememberNavController().apply {
        NavigationViewTrackingEffect(
            navController = this,
            trackArguments = true,
            destinationPredicate = DestinationPredicate()
        )
    }
    TrackScreenEvents(navController)

    CompositionLocalProvider(
        LocalUnauthNavController provides navController,
        LocalForgotPasswordState provides remember { ForgotPasswordState() },
    ) {
        NavHost(
            modifier = Modifier.testTag(Identifiers.Nav.UnauthenticatedStack.title),
            navController = navController,
            enterTransition = { fadeIn() },
            exitTransition = { fadeOut() },
            startDestination = Screen.Welcome.route
        ) {
            composable(
                route = Screen.Welcome.route,
                enterTransition = { -> slideInHorizontally(initialOffsetX = { -it }) + fadeIn() },
                exitTransition = { slideOutHorizontally(targetOffsetX = { -it }) + fadeOut() },
                content = { WelcomeScreen() }
            )
            composable(
                route = Screen.SignIn.route,
                content = { SignInScreen() }
            )
            composable(
                route = Screen.SignUp.route,
                content = { SignUpScreen() }
            )
            composable(
                route = Screen.ForgotPassword.route,
                content = { ForgotPasswordScreen() }
            )
            composable(
                route = Screen.ResetPassword.route,
                content = { ResetPasswordScreen() }
            )
            composable(
                route = Screen.PasswordChangeComplete.route,
                content = { PasswordChangeCompleteScreen() }
            )
        }
        DeepLinkHandler(
            deepLinkFlow = viewModel.branchDeeplinkUri,
            excludedPaths = DeepLinks.Authenticated.entries.map { it.value },
            handle = {
                navController.handleDeeplinkPath(it)
                viewModel.clearBranchEvent()
            }
        )
    }
}

@Composable
fun BackNavButton() {
    val navController = LocalUnauthNavController.current
    val backStackEntry by navController.currentBackStackEntryAsState()
    val canPop = backStackEntry != null && navController.previousBackStackEntry != null
    AnimatedVisibility(visible = canPop, enter = slideInHorizontally(), exit = fadeOut()) {
        IconButton(modifier = Modifier.testTag(Identifiers.Nav.UnauthenticatedStack.backNavButton),
            onClick = {
                navController.popBackStack()
            }) {
            Icon(
                imageVector = Icons.AutoMirrored.Filled.ArrowBackIos,
                contentDescription = stringResource(R.string.back_nav_content_desc)
            )
        }
    }
}
