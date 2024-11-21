package com.growthday.navigation

import YouStack
import android.net.Uri
import android.os.Bundle
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.ScaffoldDefaults
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.DialogProperties
import androidx.compose.ui.zIndex
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavController
import androidx.navigation.NavDestination
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.dialog
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.R
import com.growthday.enums.Entitlement
import com.growthday.models.ChecklistViewModel
import com.growthday.models.DashboardScreenModel
import com.growthday.models.DeveloperOptionsModel
import com.growthday.models.LifescoresViewModel
import com.growthday.models.LocalDeveloperOptionsProvider
import com.growthday.models.SearchJournalModel
import com.growthday.models.SnackbarManager
import com.growthday.models.SubscriptionPlan
import com.growthday.screens.BrendonAIWebView
import com.growthday.screens.ChallengeScreen
import com.growthday.screens.CheckListScreen
import com.growthday.screens.CommunityFeedDetailScreen
import com.growthday.screens.CommunityScreen
import com.growthday.screens.DailyCallScreen
import com.growthday.screens.DailyCameraPreviewScreen
import com.growthday.screens.DashboardScreen
import com.growthday.screens.EventDetailsScreen
import com.growthday.screens.FeedbackModal
import com.growthday.screens.ForgotPasswordScreen
import com.growthday.screens.LeaderboardScreen
import com.growthday.screens.LearnScreen
import com.growthday.screens.LocalCheckListViewModelProvider
import com.growthday.screens.MeetupDetailsScreen
import com.growthday.screens.MyProfileScreen
import com.growthday.screens.NotificationsScreen
import com.growthday.screens.PublicProfileScreen
import com.growthday.screens.ReferralScreen
import com.growthday.screens.ViewAllChallenges
import com.growthday.screens.ViewAllEventsScreen
import com.growthday.screens.ViewAllScreen
import com.growthday.services.RevenueCatService
import com.growthday.services.analytics.AnalyticsService
import com.growthday.utils.Identifiers
import com.growthday.views.CastButton
import com.growthday.views.LocalPaywallProviderModel
import com.growthday.views.player.MediaPlayerUIState
import com.growthday.views.player.MediaPlayerView
import kotlinx.coroutines.launch

/**
 * Builds content that should be displayed to an authenticated user
 * (All main app screens)
 * */

val LocalAuthNavController =
    compositionLocalOf<NavHostController> { error("No NavController provided to Authenticated Stack") }
val LocalSubscriptionPlan =
    compositionLocalOf<SubscriptionPlan> { error("No SubscriptionPlan provided to AppNavigator") }
val LocalSearchJournalViewModelProvider =
    compositionLocalOf<SearchJournalModel> { error("No SearchJournalModel provided to AppNavigator") }

@Composable
fun AuthenticatedStack() {
    val navController = rememberNavController()
    val paywallProvider = LocalPaywallProviderModel.current
    val developerOptionsModel: DeveloperOptionsModel = viewModel()
    val searchJournalModel: SearchJournalModel = hiltViewModel()
    val checklistViewModel: ChecklistViewModel = hiltViewModel()
    val lifescoresViewModel: LifescoresViewModel = viewModel()
    val subscriptionPlan = SubscriptionPlan()
    val isVisible by MediaPlayerUIState.isVisible.observeAsState(false)
    val currentRoute = remember { mutableStateOf<String?>(null) }
    val showBottomBar = remember { mutableStateOf(true) }

    LaunchedEffect(Unit) {
        if (!RevenueCatService.hasValidEntitlement(Entitlement.baseSubscription)) {
            paywallProvider.showPaywall()
        }
    }

    val routesWithoutTopBar = listOf(
        Screen.You.route,
        Screen.JournalList.route,
        Screen.JournalUpdate.routeTemplate,
        Screen.Checklist.routeTemplate,
        "${Screen.JournalDetail.route}/{journalId}",
        Screen.JournalCreate.route,
        Screen.JournalCreate.routeTemplate,
        Screen.Leaderboards.routeTemplate,
        Screen.LifeScores.route,
        Screen.MyProfile.route,
        Screen.ForgotPassword.route,
        Screen.Dashboard.route,
        "${Screen.PublicProfile.route}/{owner}",
        Screen.ViewAllChallenges.route,
        Screen.Community.route,
        "${Screen.Challenge.route}/{challengeId}",
        "${Screen.MeetupDetails.route}/{id}",
        "${Screen.DailyCall.route}/{url}/{token}/{id}",
        "${Screen.DailyCameraPreview.route}/{displayName}",
        Screen.ViewAllEvents.route,
        "${Screen.EventDetails.route}/{id}",
        Screen.Learn.route,
        Screen.FeedDetails.route,
    )
    val routesWithoutBottomBar = listOf(
        Screen.LifeScores.route,
        Screen.MyProfile.route,
        Screen.ViewAllChallenges.route,
        Screen.JournalCreate.routeTemplate,
        Screen.JournalUpdate.routeTemplate,
        Screen.Leaderboards.routeTemplate,
        "${Screen.Challenge.route}/{challengeId}",
        "${Screen.MeetupDetails.route}/{id}",
        "${Screen.DailyCall.route}/{url}/{token}/{id}",
        "${Screen.DailyCameraPreview.route}/{displayName}",
        "${Screen.EventDetails.route}/{id}",
        Screen.FeedDetails.route,
    )
    val routesWithoutStatusBar = listOf(
        Screen.MyProfile.route,
        Screen.Dashboard.route,
        "${Screen.PublicProfile.route}/{owner}",
        "${Screen.MeetupDetails.route}/{id}",
        "${Screen.EventDetails.route}/{id}"
    )
    val snackbarHostState = remember { SnackbarHostState() }
    val snackbarState by SnackbarManager.snackbarState.collectAsState()
    val coroutineScope = rememberCoroutineScope()

    navController.addOnDestinationChangedListener {
            _: NavController,
            navDestination: NavDestination,
            _: Bundle?,
        ->
        navDestination.route?.let {
            currentRoute.value = it
            AnalyticsService.screen(it)
        }
    }

    LaunchedEffect(snackbarState) {
        snackbarState?.let { state ->
            coroutineScope.launch {
                val result = snackbarHostState.showSnackbar(
                    message = state.message,
                    actionLabel = state.action?.label,
                    duration = state.duration
                )

                if (result == SnackbarResult.ActionPerformed) {
                    state.action?.handler?.invoke()
                }

                SnackbarManager.dismiss()
            }
        }
    }

    CompositionLocalProvider(
        LocalAuthNavController provides navController,
        LocalUnauthNavController provides navController,
        LocalDeveloperOptionsProvider provides developerOptionsModel,
        LocalSubscriptionPlan provides subscriptionPlan,
        LocalSearchJournalViewModelProvider provides searchJournalModel,
        LocalCheckListViewModelProvider provides checklistViewModel,
        LocalLifescoreViewModelProvider provides lifescoresViewModel
    ) {
        Scaffold(
            // Needed to make some screens behind the status bar
            contentWindowInsets = getWindowInset(currentRoute, routesWithoutStatusBar),
            modifier = Modifier.testTag(Identifiers.Nav.AuthenticatedStack.title),
            snackbarHost = { SnackbarHost(snackbarHostState) },
            topBar = {
                if (currentRoute.value !in routesWithoutTopBar) {
                    TopBar(navController)
                }
            }, // Conditionally display TopBar
            bottomBar = {
                if (currentRoute.value !in routesWithoutBottomBar) {
                    BottomBar(navController, showBottomBar)
                }
            }
        ) { paddingValues ->
            if (isVisible) {
                Box(Modifier.zIndex(1f)) {
                    MediaPlayerView(paddingValues)
                }
            }
            NavHost(
                modifier = Modifier.padding(paddingValues),
                navController = navController,
                startDestination = Screen.Dashboard.route,
                route = "auth_stack"
            ) {
                composable(Screen.You.route) { YouStack() }
                composable(Screen.Leaderboards.route) {
                    LeaderboardScreen(
                        onBackTap = { navController.popBackStack() }
                    )
                }
                composable(
                    route = Screen.Dashboard.route,
                    deepLinks = Screen.Dashboard.deepLinks,
                    arguments = Screen.Dashboard.navArgs
                ) { backStackEntry ->
                    val parentEntry = remember {
                        navController.getBackStackEntry("auth_stack")
                    }
                    val viewModel: DashboardScreenModel = hiltViewModel(parentEntry)
                    var startDailyFire = false
                    var startFeaturedVideo = false
                    backStackEntry.arguments?.let {
                        it.getString("autoplay")?.let { test ->
                            if (test == "dailyfire") {
                                startDailyFire = true
                            } else if (test == "featured") {
                                startFeaturedVideo = true
                            }
                        }
                    }
                    DashboardScreen(
                        viewModel = viewModel,
                        startDailyFire = startDailyFire,
                        startFeaturedVideo = startFeaturedVideo,
                        navigateToLeaderboard = {
                            navController.navigate(Screen.Leaderboards.route)
                        }
                    )
                }
                composable(
                    route = Screen.Learn.route,
                    deepLinks = Screen.Learn.deepLinks,
                    arguments = Screen.Learn.navArgs
                ) { backStackEntry ->
                    var entityId: String? = null
                    var childEntityId: String? = null
                    backStackEntry.arguments?.let {
                        it.getString("entityId")?.let { id -> entityId = id }
                        it.getString("childEntityId")?.let { id -> childEntityId = id }
                    }
                    LearnScreen(
                        entityId = entityId,
                        childEntityId = childEntityId
                    )
                }
                composable(
                    route = Screen.Checklist.routeTemplate,
                    arguments = Screen.Checklist.navArgs
                ) { backStackEntry ->
                    CheckListScreen(
                        onBackTap = { navController.popBackStack() },
                    )
                }
                journalGraph(navController)
                composable(
                    route = Screen.Community.route,
                    deepLinks = Screen.Community.deepLinks
                ) {
                    CommunityScreen(onBottomBarVisibilityChange = { isVisible ->
                        showBottomBar.value = isVisible
                    })
                }
                composable(
                    route = Screen.LifeScores.route,
                    deepLinks = Screen.LifeScores.deepLinks,
                    arguments = Screen.LifeScores.navArgs
                ) { backStackEntry ->
                    val assessments = backStackEntry.arguments?.getString("assessments")
                    val history = backStackEntry.arguments?.getString("history")
                    val frequency = backStackEntry.arguments?.getString("frequency")
                    LifescoreStack(assessments, history, frequency)
                }
                composable(Screen.Notifications.route) { NotificationsScreen() }
                composable(Screen.ForgotPassword.route) { ForgotPasswordScreen() }
                composable(
                    route = Screen.MyProfile.route,
                    deepLinks = Screen.MyProfile.deepLinks
                ) { MyProfileScreen() }
                composable(
                    route = "${Screen.PublicProfile.route}/{owner}",
                    arguments = listOf(navArgument("owner") { type = NavType.StringType })
                ) { backStackEntry ->
                    backStackEntry.arguments?.let {
                        it.getString("owner")?.let { owner ->
                            PublicProfileScreen(owner)
                        }
                    }
                }
                composable(
                    route = "${Screen.Challenge.route}/{challengeId}",
                    deepLinks = Screen.Challenge.deepLinks,
                    arguments = Screen.Challenge.navArgs
                ) { backStackEntry ->
                    backStackEntry.arguments?.let {
                        it.getString("challengeId")?.let { challengeId ->
                            ChallengeScreen(challengeId)
                        }
                    }
                }
                composable(
                    route = "${Screen.MeetupDetails.route}/{id}",
                    arguments = listOf(navArgument("id") { type = NavType.StringType })
                ) { backStackEntry ->
                    backStackEntry.arguments?.let {
                        it.getString("id")?.let { id ->
                            MeetupDetailsScreen(id)
                        }
                    }
                }
                composable(
                    route = Screen.ReferralProgram.route,
                    deepLinks = Screen.ReferralProgram.deepLinks
                ) {
                    ReferralScreen()
                }
                dialog(
                    route = "${Screen.ViewAll.route}/{entityType}",
                    dialogProperties = DialogProperties(usePlatformDefaultWidth = false),
                    deepLinks = Screen.ViewAll.deepLinks,
                    arguments = Screen.ViewAll.navArgs
                ) { backStackEntry ->
                    fun determineEntityType(typeString: String): EntityType? {
                        return when (typeString) {
                            "courses" -> EntityType.COURSE
                            "replays" -> EntityType.REPLAY
                            "event" -> EntityType.EVENT
                            else -> null
                        }
                    }
                    backStackEntry.arguments?.let {
                        it.getString("entityType")?.let { typeString ->
                            determineEntityType(typeString)?.let { entityType ->
                                ViewAllScreen(entityType)
                            }
                        }
                    }
                }
                composable(
                    route = Screen.ViewAllChallenges.route,
                    deepLinks = Screen.ViewAllChallenges.deepLinks
                ) {
                    ViewAllChallenges()
                }
                composable(
                    route = Screen.ViewAllEvents.route,
                    deepLinks = Screen.ViewAllEvents.deepLinks
                ) {
                    ViewAllEventsScreen()
                }
                dialog(
                    route = Screen.BrendonAIWebView.route,
                    deepLinks = Screen.BrendonAIWebView.deepLinks,
                    dialogProperties = DialogProperties(
                        usePlatformDefaultWidth = false,
                        decorFitsSystemWindows = false
                    )
                ) { _ ->
                    BrendonAIWebView()
                }
                composable(
                    route = "${Screen.DailyCall.route}/{url}/{token}/{id}",
                    arguments = listOf(
                        navArgument("url") { type = NavType.StringType },
                        navArgument("token") { type = NavType.StringType },
                        navArgument("id") { type = NavType.StringType },
                    )
                ) { backStackEntry ->
                    backStackEntry.arguments?.let {
                        val url = it.getString("url")?.let { url -> Uri.decode(url) }
                        val token = it.getString("token")?.let { token -> Uri.decode(token) }
                        val id = it.getString("id")
                        if (url != null && token != null && id != null) {
                            DailyCallScreen(url, token, id)
                        }
                    }
                }
                composable(
                    route = "${Screen.DailyCameraPreview.route}/{displayName}",
                    arguments = listOf(navArgument("displayName") { type = NavType.StringType })
                ) { backStackEntry ->
                    val displayName = backStackEntry.arguments?.getString("displayName")
                    DailyCameraPreviewScreen(displayName)
                }
                composable(
                    route = "${Screen.EventDetails.route}/{id}",
                    arguments = listOf(navArgument("id") { type = NavType.StringType })
                ) { backStackEntry ->
                    backStackEntry.arguments?.let {
                        it.getString("id")?.let { id ->
                            EventDetailsScreen(id)
                        }
                    }
                }
                composable(route = Screen.FeedDetails.route) { _ ->
                    CommunityFeedDetailScreen()
                }
            }
            FeedbackModal()
        }
    }
}

@Composable
private fun getWindowInset(
    currentRoute: MutableState<String?>,
    routesWithoutStatusBar: List<String>,
) = if (currentRoute.value in routesWithoutStatusBar) {
    WindowInsets(0, 0, 0, 0)
} else {
    ScaffoldDefaults.contentWindowInsets
}


@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TopBar(navController: NavHostController) {
    TopAppBar(
        modifier = Modifier.testTag(Identifiers.Nav.AuthenticatedStack.topAppBar),
        colors = TopAppBarDefaults.topAppBarColors(
            containerColor = MaterialTheme.colorScheme.background,
            titleContentColor = MaterialTheme.colorScheme.background,
        ),
        title = { /* TODO */ },
        actions = {
            IconButton(onClick = {
                navController.handleNavigation(Screen.BrendonAIWebView.route)
            }) {
                Image(
                    painter = painterResource(R.drawable.brendon_ai),
                    contentDescription = "BrendonAI",
                    modifier = Modifier.size(28.dp)
                )
            }
            CastButton()
            IconButton(onClick = { navController.handleNavigation(Screen.Notifications.route) }) {
                Icon(
                    painterResource(R.drawable.baseline_notifications),
                    stringResource(R.string.home_label),
                    tint = MaterialTheme.colorScheme.tertiary
                )
            }
        },
        navigationIcon = {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(
                    onClick = { /* TODO */ },
                    modifier = Modifier
                        .padding(horizontal = 4.dp)
                ) {
                    Icon(
                        painterResource(R.drawable.account_circle),
                        stringResource(R.string.home_label),
                        tint = MaterialTheme.colorScheme.tertiary
                    )
                }
                // TODO: Use User's name
                Text(
                    text = stringResource(R.string.hello_striver),
                    color = MaterialTheme.colorScheme.tertiary
                )
            }
        },
    )
}

@Composable
fun BottomBar(
    navController: NavHostController,
    showBottomBar: MutableState<Boolean>,
) {
    if (showBottomBar.value) {
        val navBackStackEntry by navController.currentBackStackEntryAsState()
        val currentDestination = navBackStackEntry?.destination
        val bottomNavDestinations = listOf(
            Screen.Dashboard,
            Screen.Learn,
            Screen.Journal,
            Screen.Community,
            Screen.You
        )
        Surface(
            modifier = Modifier
                .testTag(Identifiers.Nav.AuthenticatedStack.bottomNav),
            shadowElevation = 15.dp
        ) {
            NavigationBar(
                containerColor = MaterialTheme.colorScheme.background,
                contentColor = MaterialTheme.colorScheme.secondary,
                tonalElevation = 0.dp
            ) {
                bottomNavDestinations.forEach { screen ->
                    NavigationBarItem(
                        modifier = Modifier.testTag("${Identifiers.Nav.AuthenticatedStack.bottomNavItem}${screen.route}"), // NON-NLS
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = MaterialTheme.colorScheme.secondary,
                            unselectedIconColor = MaterialTheme.colorScheme.tertiary,
                            selectedTextColor = MaterialTheme.colorScheme.secondary,
                            unselectedTextColor = MaterialTheme.colorScheme.tertiary,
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

        Screen.You.route -> {
            Icon(
                painterResource(R.drawable.account_circle),
                stringResource(R.string.you_label)
            )
        }

        Screen.Community.route -> {
            Icon(
                painterResource(R.drawable.ic_bottom_nav_challenge),
                stringResource(R.string.community_label)
            )
        }
    }
}

fun NavHostController.handleNavigation(route: String) {
    if (currentDestination?.route != route) {
        navigate(route) {
            launchSingleTop = true
            restoreState = true
        }
    }
}
