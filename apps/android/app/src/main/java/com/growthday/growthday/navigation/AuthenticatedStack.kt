package com.growthday.growthday.navigation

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
import com.growthday.growthday.utils.TestTags

/**
 * Builds content that should be displayed to an authenticated user
 * (All main app screens)
 * */
@Composable
fun AuthenticatedStack() {
    val navController = rememberNavController()
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentDestination = navBackStackEntry?.destination

    Scaffold(
        modifier = Modifier.testTag(TestTags.Nav.AUTH_STACK),
        topBar = { TopBar() }, // Update TopBar if needed
        bottomBar = { BottomBar(currentDestination, navController) }
    ) {
        NavHost(
            modifier = Modifier.padding(it),
            navController = navController,
            startDestination = Destination.Dashboard.route
        ) {
            composable(Destination.Dashboard.route) { DashboardScreen() }
            composable(Destination.Learn.route) { LearnScreen() }
            composable(Destination.Journal.route) { JournalScreen() }
            composable(Destination.Search.route) { SearchScreen() }
            composable(Destination.Menu.route) { MenuScreen() }
            // Add other composables as needed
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
    currentDestination: NavDestination?,
    navController: NavHostController
) {
    val bottomNavDestinations = listOf(
        Destination.Dashboard,
        Destination.Journal,
        Destination.Learn,
        Destination.Search,
        Destination.Menu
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
                    modifier = Modifier.testTag("${TestTags.Nav.BOTTOM_NAV_ITEM}${screen.route}"),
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
        Destination.Dashboard.route -> {
            Icon(
                painterResource(R.drawable.ic_bottom_nav_home),
                stringResource(R.string.home_label)
            )
        }

        Destination.Learn.route -> {
            Icon(
                painterResource(R.drawable.ic_bottom_nav_learn),
                stringResource(R.string.learn_label)
            )
        }

        Destination.Journal.route -> {
            Icon(
                painterResource(R.drawable.ic_bottom_nav_journal),
                stringResource(R.string.journal_label)
            )
        }

        Destination.Search.route -> {
            Icon(
                painterResource(R.drawable.ic_bottom_nav_search),
                stringResource(R.string.search_label)
            )
        }

        Destination.Menu.route -> {
            Icon(
                painterResource(R.drawable.ic_bottom_nav_menu),
                stringResource(R.string.menu_label)
            )
        }

        Destination.LifeScores.route -> {
            Icon(
                painterResource(R.drawable.ic_bottom_nav_lifescore),
                stringResource(R.string.life_scores_label)
            )
        }

        Destination.Challenges.route -> {
            Icon(
                painterResource(R.drawable.ic_bottom_nav_challenge),
                stringResource(R.string.challenges_label)
            )
        }

        Destination.Plan.route -> {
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
