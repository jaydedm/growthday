package com.growthday.navigation

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.CircularProgressIndicator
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
import com.growthday.utils.HideStatusBar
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

    HideStatusBar()

    if (isLoading) {
        Box(
            modifier = Modifier.fillMaxSize(),
            contentAlignment = Alignment.Center
        ) {
            CircularProgressIndicator()
        }
    } else {
        NavHost(
            navController = navController,
            startDestination = OnboardingScreens.IntentCollection.route
        ) {
            composable(OnboardingScreens.IntentCollection.route) {
                IntentCollectionScreen(viewModel) {
                    navController.navigate(OnboardingScreens.UpsellValue.route)
                }
            }
            composable(OnboardingScreens.UpsellValue.route) {
                UpsellValueScreen {
                    navController.navigate(OnboardingScreens.Paywall.route)
                }
            }
            composable(OnboardingScreens.Paywall.route) {
                PaywallScreen { purchase ->
                    didPurchase.value = purchase
                    if (purchase) {
                        navController.navigate(OnboardingScreens.TrialStarted.route)
                    } else {
                        navController.navigate(OnboardingScreens.Notifications.route)
                    }
                }
            }
            composable(OnboardingScreens.TrialStarted.route) {
                TrialStartedScreen {
                    navController.navigate(OnboardingScreens.Notifications.route)
                }
            }
            composable(OnboardingScreens.Notifications.route) {
                NotificationsScreen {
                    if (authSession.profileCompleted.value == true) {
                        navController.navigate(OnboardingScreens.PreparingExperience.route)
                    } else {
                        navController.navigate(OnboardingScreens.ProfileCompletion.route)
                    }
                }
            }
            composable(OnboardingScreens.ProfileCompletion.route) {
                ProfileCompletionScreen { (firstName, lastName, phone) ->
                    firstNameState.value = firstName
                    lastNameState.value = lastName
                    phoneState.value = phone

                    navController.navigate(OnboardingScreens.PreparingExperience.route)
                }
            }
            composable(OnboardingScreens.PreparingExperience.route) {
                PreparingExperienceScreen {
                    if (didPurchase.value) {
                        navController.navigate(OnboardingScreens.PostPurchaseSurvey.route)
                    } else {
                        onComplete(
                            Triple(firstNameState.value, lastNameState.value, phoneState.value)
                        )
                    }
                }
            }
            composable(OnboardingScreens.PostPurchaseSurvey.route) {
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

sealed class OnboardingScreens(val route: String) {
    data object IntentCollection : OnboardingScreens("intent_collection")
    data object UpsellValue : OnboardingScreens("upsell_value")
    data object TrialStarted : OnboardingScreens("trial_started")
    data object Notifications : OnboardingScreens("notifications")
    data object ProfileCompletion : OnboardingScreens("profile_completion")
    data object PreparingExperience : OnboardingScreens("preparing_experience")
    data object PostPurchaseSurvey : OnboardingScreens("post_purchase_survey")
    data object Paywall : OnboardingScreens("paywall")
}
