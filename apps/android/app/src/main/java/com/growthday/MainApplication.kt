package com.growthday

import android.app.Application
import android.util.Log
import com.braze.BrazeActivityLifecycleCallbackListener
import com.google.firebase.Firebase
import com.google.firebase.FirebaseApp
import com.google.firebase.crashlytics.crashlytics
import com.growthday.enums.ParameterStoreKey
import com.growthday.services.BranchService
import com.growthday.services.BrazeService
import com.growthday.services.DataDogService
import com.growthday.services.RevenueCatService
import com.growthday.services.StatsigService
import com.growthday.services.analytics.AnalyticsService
import com.growthday.utils.AmplifyConfig
import dagger.hilt.android.HiltAndroidApp
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.launch

@HiltAndroidApp
class MainApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        Thread.setDefaultUncaughtExceptionHandler { thread, throwable ->
            Log.e("GlobalExceptionHandler", "Uncaught exception: ", throwable)
        }
        AmplifyConfig.initialize(this)
        BranchService.load(this)
        FirebaseApp.initializeApp(this)

        try {
            CoroutineScope(Dispatchers.Default).launch {
                async {
                    StatsigService.configure(
                        application = this@MainApplication
                    )
                }.await()
                RevenueCatService.configure(
                    context = this@MainApplication.applicationContext,
                    apiKey = StatsigService.getString(ParameterStoreKey.REVENUECAT_API_KEY)
                )
                AnalyticsService.configure(application = this@MainApplication)
                DataDogService.configure(application = this@MainApplication)
                BrazeService.configure(application = this@MainApplication)
                registerActivityLifecycleCallbacks(BrazeActivityLifecycleCallbackListener())
            }
        } catch (e: Exception) {
            Firebase.crashlytics.log("Initialization process failed")
            Firebase.crashlytics.log("Details: ${e.message}")
            Firebase.crashlytics.recordException(e)
        }
    }
}
