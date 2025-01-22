package com.growthday

import android.app.Application
import com.braze.BrazeActivityLifecycleCallbackListener
import com.google.firebase.Firebase
import com.google.firebase.crashlytics.crashlytics
import com.growthday.enums.ParameterStoreKey
import com.growthday.services.BrazeService
import com.growthday.services.DataDogService
import com.growthday.services.RevenueCatService
import com.growthday.services.StatsigService
import com.growthday.services.analytics.AnalyticsService
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

object InitializationManager {
    private val initializationState = MutableStateFlow<InitializationState>(InitializationState.Idle)

    val state: StateFlow<InitializationState> = initializationState

    suspend fun initialize(application: Application) {
        try {
            StatsigService.configure(application)
            StatsigService.awaitConfiguration()

            val revenueCatApiKey = StatsigService.getString(ParameterStoreKey.REVENUECAT_API_KEY)
            RevenueCatService.configure(
                context = application.applicationContext,
                apiKey = revenueCatApiKey
            )

            AnalyticsService.configure(application = application)
            DataDogService.configure(application = application)
            BrazeService.configure(application = application)
            application.registerActivityLifecycleCallbacks(BrazeActivityLifecycleCallbackListener())

            initializationState.value = InitializationState.Initialized
        } catch (e: Exception) {
            initializationState.value = InitializationState.Error(e)
            Firebase.crashlytics.log("Initialization failed: ${e.message}")
            Firebase.crashlytics.recordException(e)
        }
    }

    fun retryInitialization(application: Application) {
        CoroutineScope(Dispatchers.Default).launch {
            scheduleRetryInitialization(application)
        }
    }
}

sealed class InitializationState {
    data object Idle : InitializationState()
    data object Initialized : InitializationState()
    data class Error(val error: Throwable) : InitializationState()
}
