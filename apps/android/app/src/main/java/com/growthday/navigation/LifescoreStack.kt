package com.growthday.navigation

import ToolBar
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.KeyboardArrowDown
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.growthday.R
import com.growthday.models.LifescoreTimeRange
import com.growthday.models.LifescoreType
import com.growthday.models.LifescoresViewModel
import com.growthday.screens.LifeScoreScreen
import com.growthday.screens.LifescoreAssessmentScreen
import com.growthday.screens.LifescoreHistoryScreen
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.utils.Identifiers
import com.growthday.utils.ShareUrls
import com.growthday.views.ShareButton
import com.growthday.views.player.MediaPlayerUIState

val LocalLifescoreNavController =
    compositionLocalOf<NavHostController> { error("No LifescoreNavController provided to Authenticated Stack") }
val LocalLifescoreViewModel =
    compositionLocalOf<LifescoresViewModel> { error("No LifescoreViewModel provided") }

@Composable
fun LifescoreStack(
    assessments: String? = null,
    history: String? = null,
    frequency: String? = null
) {
    val navController = rememberNavController()
    val authNavController = LocalAuthNavController.current
    val mediaPlayerContainerHeight by MediaPlayerUIState.playerContainerHeight.observeAsState(0.dp)

    val viewModel: LifescoresViewModel = viewModel() {
        LifescoresViewModel()
    }

    val navBackStackEntry by navController.currentBackStackEntryAsState()

    // use lifescore nav controller when in lifescore nested nav stack,
    // otherwise use auth nav controller so back links work correctly
    // between nav stacks
    val onBackClick = remember(navBackStackEntry) {
        {
            val currentRoute = navBackStackEntry?.destination?.route

            if (currentRoute != "lifescores_landing" && assessments.isNullOrEmpty()) {
                navController.popBackStack()
            } else {
                authNavController.popBackStack()
            }

            Unit
        }
    }

    CompositionLocalProvider(
        LocalLifescoreNavController provides navController,
        LocalLifescoreViewModel provides viewModel
    ) {
        Scaffold(
            topBar = {
                ToolBar(
                    isVisible = true,
                    title = "Life Scores",
                    onBackClick = onBackClick,
                    actions = {
                        if (navController.currentDestination?.route == "lifescores_history") {
                            LifescoreTimeRangeFilter()
                        }

                        ShareButton(url = ShareUrls.LIFE_SCORE,
                            title = stringResource(R.string.lifescores_share_title),
                            onClick = {
                                AnalyticsService.track(
                                    Click(
                                        name = "Lifescores Share",
                                        type = ElementType.BUTTON,
                                        elementId = Identifiers.Screens.Lifescores.shareButton,
                                    )
                                )
                            }
                        )
                    }
                )
            },
        ) { paddingValues ->
            NavHost(
                navController = navController,
                startDestination = "lifescores_landing",
                modifier = Modifier.padding(
                    top = paddingValues.calculateTopPadding(),
                    bottom = mediaPlayerContainerHeight
                )
            ) {
                composable("lifescores_landing") {
                    LifeScoreScreen()
                }
                composable(
                    route = "lifescores_assessment{frequency}",
                    arguments = listOf(
                        navArgument("frequency") {
                            type = NavType.StringType
                            nullable = true
                        }
                    )
                ) { backStackEntry ->
                    val frequency = backStackEntry.arguments?.getString("frequency")
                    LifescoreAssessmentScreen(frequency)
                }
                composable(
                    route = "lifescores_history/{frequency}",
                    arguments = listOf(
                        navArgument("frequency") {
                            type = NavType.StringType
                            nullable = true
                        }
                    )
                ) { backStackEntry ->
                    val frequency = backStackEntry.arguments?.getString("frequency")
                    LifescoreHistoryScreen(frequency)
                }
            }
            LaunchedEffect(assessments) {
                assessments?.let {
                    handleDeepLink(
                        navController = navController,
                        toHistory = !history.isNullOrEmpty(),
                        frequency = frequency
                    )
                }
            }
        }
    }
}

@Composable
fun LifescoreTimeRangeFilter() {

    val viewModel = LocalLifescoreViewModel.current
    val timeRangeFilter by viewModel.timeRangeFilter.collectAsState()
    val lifescoreType by viewModel.lifescoreType.collectAsState()
    val expanded = remember { mutableStateOf(false) }

    val onMenuItemClick = fun(timeRange: LifescoreTimeRange) {
        viewModel.setTimeRangeFilter(timeRange)
        expanded.value = false

        if (timeRange != timeRangeFilter && lifescoreType == LifescoreType.DAILY) {
            viewModel.getDailyLifescores(timeRange.daysInt.toLong())
        }

        if (timeRange != timeRangeFilter && lifescoreType == LifescoreType.WHOLE_LIFE) {
            viewModel.getWholeLifeLifescores(timeRange.daysInt.toLong())
        }
    }

    Box {
        Row(
            modifier = Modifier
                .border(
                    BorderStroke(1.dp, color = MaterialTheme.colorScheme.surface),
                    RoundedCornerShape(10.dp)
                )
                .padding(6.dp)
                .clickable {
                    expanded.value = true
                }
        ) {
            Text(text = timeRangeFilter.displayName)
            Icon(
                imageVector = Icons.Outlined.KeyboardArrowDown,
                contentDescription = stringResource(R.string.delete),
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.size(24.dp)
            )
        }
        DropdownMenu(
            expanded = expanded.value,
            onDismissRequest = { expanded.value = false },
            modifier = Modifier.background(MaterialTheme.colorScheme.surface)
        ) {
            LifescoreTimeRange.values().forEach { timeRange ->
                DropdownMenuItem(
                    text = { Text(text = timeRange.displayName) },
                    onClick = { onMenuItemClick(timeRange) },
                )
            }
        }
    }
}

private fun handleDeepLink(
    navController: NavHostController,
    toHistory: Boolean,
    frequency: String?
) {
    if (toHistory) {
        navController.navigate("lifescores_history/$frequency")
    } else {
        navController.navigate("lifescores_assessment$frequency")
    }
}
