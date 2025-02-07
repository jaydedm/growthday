package com.growthday.navigation

import YouStackScreens
import android.net.Uri
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.ScaffoldDefaults
import androidx.compose.material3.Snackbar
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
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
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.DialogProperties
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.dialog
import androidx.navigation.compose.navigation
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import androidx.navigation.navDeepLink
import com.datadog.android.compose.ExperimentalTrackingApi
import com.datadog.android.compose.NavigationViewTrackingEffect
import com.growthday.InitializationManager
import com.growthday.MainApplication
import com.growthday.R
import com.growthday.enums.Entitlement
import com.growthday.enums.LearnType
import com.growthday.enums.PlayerMode
import com.growthday.extensions.handleNavigation
import com.growthday.models.AuthenticatedViewModel
import com.growthday.models.BottomSheetViewModel
import com.growthday.models.ChecklistViewModel
import com.growthday.models.DashboardScreenModel
import com.growthday.models.DeveloperOptionsModel
import com.growthday.models.DialogViewModel
import com.growthday.models.LifescoresViewModel
import com.growthday.models.LocalDeveloperOptionsProvider
import com.growthday.models.SearchJournalModel
import com.growthday.models.SearchNoteModel
import com.growthday.models.SnackbarManager
import com.growthday.models.SubscriptionPlan
import com.growthday.models.state.MediaPlayerUIState
import com.growthday.models.state.Tab
import com.growthday.screens.BrendonAIWebView
import com.growthday.screens.ChallengeScreen
import com.growthday.screens.CommunityFeedDetailScreen
import com.growthday.screens.CommunityScreen
import com.growthday.screens.DailyCallScreen
import com.growthday.screens.DailyCameraPreviewScreen
import com.growthday.screens.DashboardScreen
import com.growthday.screens.DeepLinkTester
import com.growthday.screens.EventDetailsScreen
import com.growthday.screens.FeedbackModal
import com.growthday.screens.ForgotPasswordScreen
import com.growthday.screens.LeaderboardScreen
import com.growthday.screens.LearnScreen
import com.growthday.screens.LifeScoreScreen
import com.growthday.screens.LifescoreAssessmentScreen
import com.growthday.screens.LifescoreHistoryScreen
import com.growthday.screens.LocalCheckListViewModelProvider
import com.growthday.screens.MeetupDetailsScreen
import com.growthday.screens.NotesScreen
import com.growthday.screens.NotificationsScreen
import com.growthday.screens.PublicProfileScreen
import com.growthday.screens.ViewAllChallenges
import com.growthday.screens.ViewAllEventsScreen
import com.growthday.screens.ViewAllScreen
import com.growthday.screens.YouScreen
import com.growthday.services.RevenueCatService
import com.growthday.services.analytics.TrackScreenEvents
import com.growthday.ui.NoteDetailScreen
import com.growthday.utils.DeepLinkHandler
import com.growthday.utils.Identifiers
import com.growthday.views.BottomSheetProvider
import com.growthday.views.DialogProvider
import com.growthday.views.LocalBottomSheetModelProvider
import com.growthday.views.LocalDialogModelProvider
import com.growthday.views.LocalPaywallProviderModel
import com.growthday.views.PaywallView
import com.growthday.views.journal.CreateJournal
import com.growthday.views.journal.JournalDetail
import com.growthday.views.journal.JournalUpdate
import com.growthday.views.player.MediaPlayerView
import com.revenuecat.purchases.Purchases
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
val LocalLifescoreViewModelProvider =
    compositionLocalOf<LifescoresViewModel> { error("No LifescoreViewModel provided") }

@OptIn(ExperimentalTrackingApi::class)
@Composable
fun AuthenticatedStack(
    authenticatedViewModel: AuthenticatedViewModel = hiltViewModel(),
) {
    val paywallProvider = LocalPaywallProviderModel.current
    val searchNoteModel: SearchNoteModel = viewModel()
    val developerOptionsModel: DeveloperOptionsModel = viewModel()
    val searchJournalModel: SearchJournalModel = hiltViewModel()
    val checklistViewModel: ChecklistViewModel = hiltViewModel()
    val dialogViewModel: DialogViewModel = viewModel()
    val bottomSheetViewModel: BottomSheetViewModel = viewModel()
    val lifescoresViewModel: LifescoresViewModel = viewModel()
    val subscriptionPlan: SubscriptionPlan = viewModel()
    val mediaPlayerVisible by MediaPlayerUIState.isVisible.observeAsState(false)
    val mediaPlayerMode by MediaPlayerUIState.mode.observeAsState(PlayerMode.FULL)
    val currentRoute = remember { mutableStateOf<String?>(null) }
    val showBottomBar = remember { mutableStateOf(true) }
    val navController = rememberNavController().apply {
        NavigationViewTrackingEffect(
            navController = this,
            trackArguments = true,
            destinationPredicate = DestinationPredicate()
        )
    }

    val routesWithoutBottomBar = listOf(
        Screen.LifeScores.route,
        Screen.LifeScoresAssessment.routeTemplate,
        Screen.MyProfile.route,
        Screen.ViewAllChallenges.route,
        Screen.JournalCreate.routeTemplate,
        "${Screen.JournalUpdate.route}/{journalId}",
        Screen.Leaderboards.routeTemplate,
        "${Screen.Challenge.route}/{challengeId}",
        Screen.MeetupDetails.routeTemplate,
        "${Screen.DailyCall.route}/{url}/{token}/{id}",
        "${Screen.DailyCameraPreview.route}/{displayName}",
        "${Screen.EventDetails.route}/{id}",
        Screen.FeedDetails.route,
        Screen.ChallengeJournalDetails.routeTemplate,
        Screen.ChallengeJournalUpdate.routeTemplate,
        Screen.ChallengeJournalCreate.routeTemplate
    )
    val routesWithoutStatusBar = listOf(
        Screen.MyProfile.route,
        Screen.Dashboard.routeTemplate,
        "${Screen.PublicProfile.route}/{owner}",
        Screen.MeetupDetails.routeTemplate,
        "${Screen.EventDetails.route}/{id}"
    )
    val snackbarHostState = remember { SnackbarHostState() }
    val snackbarState by SnackbarManager.snackbarState.collectAsState()
    val coroutineScope = rememberCoroutineScope()
    val currentBackStackEntry by navController.currentBackStackEntryAsState()
    var paywallShown by rememberSaveable { mutableStateOf(false) }

    TrackScreenEvents(navController)

    LaunchedEffect(Unit) {
        if (!paywallShown) {
            if (Purchases.isConfigured) {
                if (!RevenueCatService.hasValidEntitlement(Entitlement.baseSubscription)) {
                    paywallProvider.showPaywall()
                    paywallShown = true
                }
            } else {
                InitializationManager.retryInitialization(MainApplication.getInstance())
            }
        }
    }

    LaunchedEffect(currentBackStackEntry?.destination?.route) {
        currentBackStackEntry?.destination?.route?.let { route ->
            currentRoute.value = route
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

    LaunchedEffect(currentRoute.value, mediaPlayerMode, mediaPlayerVisible) {
        if (currentRoute.value !in routesWithoutBottomBar && !(mediaPlayerVisible && mediaPlayerMode == PlayerMode.FULL)) {
            showBottomBar.value = true
        } else {
            showBottomBar.value = false
        }
    }

    CompositionLocalProvider(
        LocalAuthNavController provides navController,
        LocalUnauthNavController provides navController,
        LocalDeveloperOptionsProvider provides developerOptionsModel,
        LocalSubscriptionPlan provides subscriptionPlan,
        LocalSearchJournalViewModelProvider provides searchJournalModel,
        LocalCheckListViewModelProvider provides checklistViewModel,
        LocalLifescoreViewModelProvider provides lifescoresViewModel,
        LocalDialogModelProvider provides dialogViewModel,
        LocalBottomSheetModelProvider provides bottomSheetViewModel
    ) {
        val youStackScreens = YouStackScreens.All.getItems()
        Scaffold(
            // Needed to make some screens behind the status bar
            contentWindowInsets = getWindowInset(currentRoute, routesWithoutStatusBar),
            modifier = Modifier.testTag(Identifiers.Nav.AuthenticatedStack.title),
            snackbarHost = {
                SnackbarHost(snackbarHostState) { data ->
                    Snackbar(
                        snackbarData = data,
                        actionColor = MaterialTheme.colorScheme.primary,
                        containerColor = MaterialTheme.colorScheme.surfaceVariant,
                        contentColor = MaterialTheme.colorScheme.onBackground,
                    )
                }
            },
            bottomBar = {
                BottomBar(navController, showBottomBar)
            }
        ) { paddingValues ->
            NavHost(
                modifier = Modifier.padding(paddingValues),
                navController = navController,
                startDestination = Screen.Dashboard.route,
                route = "auth_stack"
            ) {
                navigation(
                    route = Screen.YouStack.route,
                    startDestination = Screen.You.route
                ) {
                    composable(
                        route = Screen.You.route,
                        deepLinks = listOf(
                            navDeepLink {
                                uriPattern = "$ROOT_URI${Screen.You.route}"
                            }
                        )
                    ) {
                        YouScreen()
                    }

                    composable(route = Screen.Paywall.route) {
                        PaywallView(dismissRequest = { navController.popBackStack() })
                    }

                    composable(
                        route = Screen.DeepLinkTester.route,
                        enterTransition = { ->
                            slideInHorizontally(initialOffsetX = { it })
                        },
                        exitTransition = {
                            slideOutHorizontally(targetOffsetX = { it })
                        }
                    ) {
                        DeepLinkTester()
                    }

                    youStackScreens.forEach { item ->
                        when (item.route) {
                            Screen.LifeScoreStack.route -> {
                                navigation(
                                    route = item.route,
                                    startDestination = Screen.LifeScores.route,
                                    enterTransition = { ->
                                        slideInHorizontally(initialOffsetX = { it })
                                    },
                                    exitTransition = {
                                        slideOutHorizontally(targetOffsetX = { it })
                                    }
                                ) {
                                    composable(Screen.LifeScores.route) {
                                        LifeScoreScreen()
                                    }
                                    composable(
                                        route = Screen.LifeScoresAssessment.routeTemplate,
                                        deepLinks = Screen.LifeScoresAssessment.deepLinks,
                                        arguments = Screen.LifeScoresAssessment.navArgs
                                    ) { backStackEntry ->
                                        val frequency =
                                            backStackEntry.arguments?.getString("frequency")
                                        LifescoreAssessmentScreen(
                                            onScoreSubmitted = {
                                                navController.navigate(Screen.LifeScores.route)
                                            },
                                            frequencyFromDeeplink = frequency,
                                        )
                                    }
                                    composable(
                                        route = Screen.LifeScoresHistory.routeTemplate,
                                        arguments = Screen.LifeScoresHistory.navArgs
                                    ) { backStackEntry ->
                                        val frequency =
                                            backStackEntry.arguments?.getString("frequency")
                                        LifescoreHistoryScreen(
                                            frequency,
                                            onBackTap = { navController.popBackStack() }
                                        )
                                    }
                                }
                            }

                            Screen.NotesStack.route -> {
                                navigation(
                                    route = item.route,
                                    startDestination = Screen.NotesScreen.route,
                                    enterTransition = { ->
                                        slideInHorizontally(initialOffsetX = { it })
                                    },
                                    exitTransition = {
                                        slideOutHorizontally(targetOffsetX = { it })
                                    }
                                ) {
                                    composable(
                                        route = Screen.NotesScreen.route,
                                        deepLinks = Screen.NotesScreen.deepLinks
                                    ) {
                                        NotesScreen(searchNoteModel)
                                    }
                                    composable(
                                        route = Screen.NoteDetail.routeTemplate,
                                        arguments = Screen.NoteDetail.navArgs
                                    ) { backStackEntry ->
                                        val noteId = backStackEntry.arguments?.getString("noteId")
                                        val note =
                                            searchNoteModel.notes.collectAsState().value.find { it.parentId == noteId }
                                        note?.let {
                                            NoteDetailScreen(
                                                note = it,
                                                searchNoteModel,
                                                navController = navController
                                            )
                                        }
                                    }
                                }
                            }

                            else -> {
                                composable(
                                    deepLinks = item.deepLinks,
                                    route = item.route,
                                    enterTransition = { ->
                                        slideInHorizontally(initialOffsetX = { it })
                                    },
                                    exitTransition = {
                                        slideOutHorizontally(targetOffsetX = { it })
                                    }
                                ) {
                                    item.screen()
                                }
                            }
                        }
                    }
                }

                composable(Screen.Leaderboards.route) {
                    LeaderboardScreen(
                        onBackTap = { navController.popBackStack() }
                    )
                }
                composable(
                    route = Screen.Dashboard.routeTemplate,
                    deepLinks = Screen.Dashboard.deepLinks,
                    arguments = Screen.Dashboard.navArgs
                ) { backStackEntry ->
                    val parentEntry = remember {
                        navController.getBackStackEntry("auth_stack")
                    }
                    val viewModel: DashboardScreenModel = hiltViewModel(parentEntry)
                    var cardScrollTarget: String? = null
                    backStackEntry.arguments?.let {
                        it.getString("card")?.let { card ->
                            if (card != "{card}") {
                                cardScrollTarget = card
                            }
                        }
                    }

                    DashboardScreen(
                        viewModel = viewModel,
                        cardScrollTarget = cardScrollTarget,
                        navigateToLeaderboard = {
                            navController.navigate(Screen.Leaderboards.route)
                        }
                    )
                }
                composable(
                    route = Screen.Learn.routeTemplate,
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
                journalGraph(navController)
                composable(
                    route = Screen.Community.routeTemplate,
                    deepLinks = Screen.Community.deepLinks,
                    arguments = Screen.Community.navArgs
                ) { backStackEntry ->
                    val tab = backStackEntry.arguments?.getString("tab")
                    CommunityScreen(
                        onBottomBarVisibilityChange = { isVisible ->
                            showBottomBar.value = isVisible
                        },
                        tab = tab?.let { Tab.fromValue(it) }
                    )
                }
                composable(Screen.Notifications.route) { NotificationsScreen() }
                composable(Screen.ForgotPassword.route) { ForgotPasswordScreen() }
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
                    route = Screen.MeetupDetails.routeTemplate,
                    arguments = Screen.MeetupDetails.navArgs,
                    deepLinks = Screen.MeetupDetails.deepLinks
                ) { backStackEntry ->
                    backStackEntry.arguments?.let {
                        it.getString("meetupId")?.let { id ->
                            MeetupDetailsScreen(id)
                        }
                    }
                }
                composable(
                    route = Screen.ViewAll.routeTemplate,
                    deepLinks = Screen.ViewAll.deepLinks,
                    arguments = Screen.ViewAll.navArgs,
                ) { backStackEntry ->
                    backStackEntry.arguments?.let {
                        it.getString("entityType")?.let { type ->
                            LearnType.fromNavArg(type)?.let {
                                ViewAllScreen(it)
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
                    route = Screen.ChallengeJournalDetails.routeTemplate,
                    deepLinks = Screen.ChallengeJournalDetails.deepLinks,
                    arguments = Screen.ChallengeJournalDetails.navArgs,
                ) { backStackEntry ->
                    backStackEntry.arguments?.let {
                        it.getString("journalId")?.let { id ->
                            JournalDetail(
                                journalId = id,
                                isFromChallenge = true,
                                navController = navController
                            )
                        }
                    }
                }
                composable(
                    route = Screen.ChallengeJournalUpdate.routeTemplate,
                    deepLinks = Screen.ChallengeJournalUpdate.deepLinks,
                    arguments = Screen.ChallengeJournalUpdate.navArgs,
                ) { backStackEntry ->
                    backStackEntry.arguments?.let {
                        it.getString("journalId")?.let { id ->
                            JournalUpdate(
                                journalId = id,
                                isFromChallenge = true,
                                onBackPress = {
                                    navController.popBackStack()
                                },
                                onChangesSubmitted = {},
                                onChangesAbandoned = {
                                    navController.popBackStack()
                                }
                            )
                        }
                    }
                }
                composable(
                    route = Screen.ChallengeJournalCreate.routeTemplate,
                    deepLinks = Screen.ChallengeJournalCreate.deepLinks,
                    arguments = Screen.ChallengeJournalCreate.navArgs,
                ) { backStackEntry ->
                    backStackEntry.arguments?.let {
                        it.getString("parentId")?.let { url -> Uri.decode(url) }?.let { parentId ->
                            CreateJournal(
                                parentId = parentId,
                                onBackNav = {
                                    navController.popBackStack()
                                },
                                onJournalCreated = {
                                    navController.popBackStack()
                                },
                                isPromptSelected = false
                            )
                        }
                    }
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
                    arguments = Screen.EventDetails.navArgs,
                    deepLinks = Screen.EventDetails.deepLinks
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
            DeepLinkHandler(
                deepLinkFlow = authenticatedViewModel.branchDeeplinkUri,
                navController = navController,
                clearBranchEvent = authenticatedViewModel::clearBranchEvent
            )
            MediaPlayerView(paddingValues)
            DialogProvider()
            BottomSheetProvider(paddingValues)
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
            Screen.YouStack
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
                        selected = currentDestination?.hierarchy?.any { it.route == screen.routeTemplate } == true,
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

        Screen.YouStack.route -> {
            Icon(
                painterResource(R.drawable.account_circle),
                stringResource(R.string.you_label)
            )
        }

        Screen.Community.route -> {
            Icon(
                painterResource(R.drawable.ic_community),
                stringResource(R.string.community_label)
            )
        }
    }
}
