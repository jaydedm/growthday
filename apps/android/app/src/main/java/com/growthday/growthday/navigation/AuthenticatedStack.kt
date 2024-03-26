package com.growthday.growthday.navigation

import android.os.Bundle
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import androidx.navigation.NavDestination
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.growthday.growthday.R
import com.growthday.growthday.screens.DashboardScreen
import com.growthday.growthday.screens.JournalScreen
import com.growthday.growthday.screens.LearnScreen
import com.growthday.growthday.screens.MenuScreen
import com.growthday.growthday.screens.SearchScreen
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.utils.TestTags

/**
 * Builds content that should be displayed to an authenticated user
 * (All main app screens)
 * */
@Composable
fun AuthenticatedStack() {
    val navController = rememberNavController()

    navController.addOnDestinationChangedListener { _: NavController,
                                                    navDestination: NavDestination,
                                                    _: Bundle? ->
        navDestination.route?.let { AnalyticsService.screen(it) }
    }

    Scaffold(
        modifier = Modifier.testTag(TestTags.Nav.AUTH_STACK),
        topBar = { TopBar() }, // Update TopBar if needed
        bottomBar = { BottomBar(navController) }
    ) {
        NavHost(
            modifier = Modifier.padding(it),
            navController = navController,
            startDestination = Screen.Dashboard.route
        ) {
            composable(Screen.Dashboard.route) { DashboardScreen() }
            composable(Screen.Learn.route) { LearnScreen() }
            composable(Screen.Journal.route) { JournalScreen() }
            composable(Screen.Search.route) { SearchScreen() }
            composable(Screen.Menu.route) { MenuScreen() }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TopBar() {
    TopAppBar(
        modifier = Modifier.testTag(TestTags.Nav.TOP_APP_BAR),
        colors = TopAppBarDefaults.topAppBarColors(
            containerColor = MaterialTheme.colorScheme.secondary,
            titleContentColor = MaterialTheme.colorScheme.secondary,
        ),
        title = {
            Text("") //TODO: Probably a better way to remove this title
        },
    )
}

@Composable
fun BottomBar(
    navController: NavHostController
) {
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentDestination = navBackStackEntry?.destination
    val bottomNavDestinations = listOf(
        Screen.Dashboard,
        Screen.Journal,
        Screen.Learn,
        Screen.Search,
        Screen.Menu
    )
    Surface(
        modifier = Modifier.testTag(TestTags.Nav.BOTTOM_NAV),
        shadowElevation = 15.dp
    ) {
        NavigationBar(
            containerColor = MaterialTheme.colorScheme.background,
            contentColor = MaterialTheme.colorScheme.secondary,
            tonalElevation = 0.dp
        ) {
            bottomNavDestinations.forEach { screen ->
                NavigationBarItem(
                    modifier = Modifier.testTag("${TestTags.Nav.BOTTOM_NAV_ITEM}${screen.route}"), // NON-NLS
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = MaterialTheme.colorScheme.secondary,
                        unselectedIconColor = MaterialTheme.colorScheme.onSurface,
                        selectedTextColor = MaterialTheme.colorScheme.secondary,
                        unselectedTextColor = MaterialTheme.colorScheme.onSurface,
                        indicatorColor = MaterialTheme.colorScheme.background
                    ),
                    alwaysShowLabel = true,
                    selected = currentDestination?.hierarchy?.any { it.route == screen.route } == true,
                    onClick = { navController.handleNavigation(screen.route) },
                    icon = { GetIcon(route = screen.route) },
                    label = { Text(stringResource(screen.labelResId), fontSize = 10.sp) }
                )
            }
        }
    }
}

@Composable
private fun GetIcon(route: String) {
    when (route) {
        Screen.Dashboard.route -> {
            Icon(
                painterResource(R.drawable.ic_bottom_nav_home),
                stringResource(R.string.home_label)
            )
        }

        Screen.Learn.route -> {
            Icon(
                painterResource(R.drawable.ic_bottom_nav_learn),
                stringResource(R.string.learn_label)
            )
        }

        Screen.Journal.route -> {
            Icon(
                painterResource(R.drawable.ic_bottom_nav_journal),
                stringResource(R.string.journal_label)
            )
        }

        Screen.Search.route -> {
            Icon(
                painterResource(R.drawable.ic_bottom_nav_search),
                stringResource(R.string.search_label)
            )
        }

        Screen.Menu.route -> {
            Icon(
                painterResource(R.drawable.ic_bottom_nav_menu),
                stringResource(R.string.menu_label)
            )
        }

        Screen.LifeScores.route -> {
            Icon(
                painterResource(R.drawable.ic_bottom_nav_lifescore),
                stringResource(R.string.life_scores_label)
            )
        }

        Screen.Challenges.route -> {
            Icon(
                painterResource(R.drawable.ic_bottom_nav_challenge),
                stringResource(R.string.challenges_label)
            )
        }

        Screen.Plan.route -> {
            Icon(
                painterResource(R.drawable.ic_bottom_nav_plan),
                stringResource(R.string.plans_label)
            )
        }
    }
}

private fun NavHostController.handleNavigation(route: String) {
    navigate(route) {
        popUpTo(graph.findStartDestination().id) {
            saveState = true
        }
        restoreState = true
        launchSingleTop = true
    }
}
