package com.growthday.growthday.navigation

import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.growthday.growthday.screens.SignInScreen
import com.growthday.growthday.screens.SignUpScreen
import com.growthday.growthday.utils.TestTags

/**
 * Builds content that should be displayed to an unauthenticated user.
 * Right now just Sign in / Sign up
 * */
@Composable
fun UnauthenticatedStack() {
    val navController = rememberNavController()
    NavHost(
        modifier = Modifier.testTag(TestTags.Nav.UNAUTH_STACK),
        navController = navController,
        startDestination = Destination.SignIn.route
    ) {
        composable(Destination.SignIn.route) { SignInScreen(navController) }
        composable(Destination.SignUp.route) { SignUpScreen(navController) }
    }
}