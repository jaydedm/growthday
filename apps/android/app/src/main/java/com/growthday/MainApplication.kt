package com.growthday

import android.app.Application
import android.util.Log
import com.braze.BrazeActivityLifecycleCallbackListener
import com.growthday.domain.repository.RevenueCatRepository
import com.growthday.domain.repository.StatsigRepository
import com.growthday.services.BranchService
import com.growthday.services.BrazeService
import com.growthday.services.DataDogService
import com.growthday.services.analytics.AnalyticsService
import com.growthday.utils.AmplifyConfig
import dagger.hilt.android.HiltAndroidApp
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltAndroidApp
class MainApplication : Application() {
    @Inject
    lateinit var statsigRepository: StatsigRepository

    @Inject
    lateinit var revenueCatRepository: RevenueCatRepository

    override fun onCreate() {
        super.onCreate()
        Thread.setDefaultUncaughtExceptionHandler { thread, throwable ->
            Log.e("GlobalExceptionHandler", "Uncaught exception: ", throwable)
        }
        AmplifyConfig.initialize(this)
        BranchService.load(this)

        CoroutineScope(Dispatchers.Default).launch {
            async { statsigRepository.configure() }.await()
            revenueCatRepository.configure()
            AnalyticsService.configure(application = this@MainApplication)
            DataDogService.configure(application = this@MainApplication)
            BrazeService.configure(application = this@MainApplication)
            registerActivityLifecycleCallbacks(BrazeActivityLifecycleCallbackListener())
        }
    }
}
