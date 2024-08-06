package com.growthday.growthday.navigation

import BackNavBar
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.growthday.growthday.R
import com.growthday.growthday.models.LifescoresViewModel
import com.growthday.growthday.screens.LifeScoreScreen
import com.growthday.growthday.screens.LifescoreAssessmentScreen
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.Click
import com.growthday.growthday.services.analytics.ElementType
import com.growthday.growthday.utils.Identifiers
import com.growthday.growthday.views.ShareButton

val LocalLifescoreNavController =
    compositionLocalOf<NavHostController> { error("No LifescoreNavController provided to Authenticated Stack") }
val LocalLifescoreViewModel =
    compositionLocalOf<LifescoresViewModel> { error("No LifescoreViewModel provided") }

@Composable
fun LifescoreStack() {
    val navController = rememberNavController()
    val authNavController = LocalAuthNavController.current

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

            if (currentRoute != "lifescores_landing") {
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
                BackNavBar(
                    isVisible = true,
                    title = "Life Scores",
                    onBackClick = onBackClick,
                    actions = {
                        ShareButton(url = stringResource(R.string.lifescores_share_url),
                            title = stringResource(R.string.lifescores_share_title),
                            color = MaterialTheme.colorScheme.primary,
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
                modifier = Modifier.padding(top = paddingValues.calculateTopPadding())
            ) {
                composable("lifescores_landing") {
                    LifeScoreScreen()
                }
                composable("lifescores_assessment") {
                    LifescoreAssessmentScreen()
                }
            }
        }
    }
}
