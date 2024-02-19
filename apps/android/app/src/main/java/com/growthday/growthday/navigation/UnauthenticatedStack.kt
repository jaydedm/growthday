package com.growthday.growthday.navigation

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.CenterAlignedTopAppBar
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.res.vectorResource
import androidx.compose.ui.unit.dp
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.growthday.growthday.R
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
    val backStackEntry by navController.currentBackStackEntryAsState()
    CompositionLocalProvider(
        LocalUnauthNavController provides navController
    ) {
        Scaffold(
            topBar = {
                UnauthenticatedAppBar(
                    currentScreen = backStackEntry?.destination?.route ?: "",
                    canNavigateBack = navController.previousBackStackEntry != null,
                    navigateUp = { navController.navigateUp() }
                )
            }
        ) {
            NavHost(
                modifier = Modifier
                    .testTag(TestTags.Nav.UNAUTH_STACK)
                    .padding(it),
                navController = navController,
                startDestination = Destination.SignIn.route
            ) {
                composable(Destination.SignIn.route) { SignInScreen() }
                composable(Destination.SignUp.route) { SignUpScreen() }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun UnauthenticatedAppBar(
    currentScreen: String,
    canNavigateBack: Boolean,
    navigateUp: () -> Unit,
    modifier: Modifier = Modifier
) {
    CenterAlignedTopAppBar(
        modifier = modifier.padding(horizontal = 16.dp),
        colors = TopAppBarDefaults.topAppBarColors(
            containerColor = MaterialTheme.colorScheme.background,
            titleContentColor = MaterialTheme.colorScheme.onPrimary,
        ),
        navigationIcon = {
            if (canNavigateBack) {
                IconButton(
                    onClick = { navigateUp() }
                ) {
                    Icon(
                        imageVector = ImageVector.vectorResource(R.drawable.ic_nav_back),
                        contentDescription = "Return from $currentScreen",
                        tint = Color.Unspecified,
                        modifier = Modifier
                            .size(24.dp)
                            .testTag(TestTags.Nav.BACK_NAV)
                    )
                }
            }
        },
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
