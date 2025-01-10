package com.growthday.navigation

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.growthday.LocalAuthSession
import com.growthday.models.OnboardingViewModel
import com.growthday.screens.onboarding.IntentCollectionScreen
import com.growthday.screens.onboarding.NotificationsScreen
import com.growthday.screens.onboarding.PaywallScreen
import com.growthday.screens.onboarding.PostPurchaseSurveyScreen
import com.growthday.screens.onboarding.PreparingExperienceScreen
import com.growthday.screens.onboarding.ProfileCompletionScreen
import com.growthday.screens.onboarding.TrialStartedScreen
import com.growthday.screens.onboarding.UpsellValueScreen
import com.growthday.services.analytics.TrackScreenEvents
import com.growthday.utils.HideStatusBar
import com.growthday.views.LogoLoadingAnimation
import kotlinx.coroutines.flow.MutableStateFlow

@Composable
fun OnboardingStack(
    viewModel: OnboardingViewModel = hiltViewModel(),
    onComplete: (Triple<String, String, String>) -> Unit,
) {
    val navController = rememberNavController()
    val authSession = LocalAuthSession.current
    val didPurchase = remember { mutableStateOf(false) }
    val isLoading by viewModel.loading.collectAsState()
    val firstNameState: MutableStateFlow<String> = MutableStateFlow("")
    val lastNameState: MutableStateFlow<String> = MutableStateFlow("")
    val phoneState: MutableStateFlow<String> = MutableStateFlow("")

    TrackScreenEvents(navController)

    HideStatusBar()

    if (isLoading) {
        Box(
            modifier = Modifier.fillMaxSize(),
            contentAlignment = Alignment.Center
        ) {
            LogoLoadingAnimation()
        }
    } else {
        NavHost(
            navController = navController,
            startDestination = Screen.IntentCollection.route
        ) {
            composable(Screen.IntentCollection.route) {
                IntentCollectionScreen(viewModel) {
                    navController.navigate(Screen.UpsellValue.route)
                }
            }
            composable(Screen.UpsellValue.route) {
                UpsellValueScreen {
                    navController.navigate(Screen.OnboardingPaywall.route)
                }
            }
            composable(Screen.OnboardingPaywall.route) {
                PaywallScreen { purchase ->
                    didPurchase.value = purchase
                    if (purchase) {
                        navController.navigate(Screen.TrialStarted.route)
                    } else {
                        navController.navigate(Screen.OnboardingNotifications.route)
                    }
                }
            }
            composable(Screen.TrialStarted.route) {
                TrialStartedScreen {
                    navController.navigate(Screen.OnboardingNotifications.route)
                }
            }
            composable(Screen.OnboardingNotifications.route) {
                NotificationsScreen {
                    if (authSession.profileCompleted.value == true) {
                        navController.navigate(Screen.PreparingExperience.route)
                    } else {
                        navController.navigate(Screen.ProfileCompletion.route)
                    }
                }
            }
            composable(Screen.ProfileCompletion.route) {
                ProfileCompletionScreen { (firstName, lastName, phone) ->
                    firstNameState.value = firstName
                    lastNameState.value = lastName
                    phoneState.value = phone

                    navController.navigate(Screen.PreparingExperience.route)
                }
            }
            composable(Screen.PreparingExperience.route) {
                PreparingExperienceScreen {
                    if (didPurchase.value) {
                        navController.navigate(Screen.PostPurchaseSurvey.route)
                    } else {
                        onComplete(
                            Triple(firstNameState.value, lastNameState.value, phoneState.value)
                        )
                    }
                }
            }
            composable(Screen.PostPurchaseSurvey.route) {
                PostPurchaseSurveyScreen(viewModel) {
                    viewModel.showLoading()
                    onComplete(
                        Triple(firstNameState.value, lastNameState.value, phoneState.value)
                    )
                }
            }
        }
    }
}
