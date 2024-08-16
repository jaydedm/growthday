package com.growthday

import android.app.Application
import com.growthday.services.DataDogService
import com.growthday.services.StatsigService
import com.growthday.services.analytics.AnalyticsService
import com.growthday.utils.AmplifyConfig
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking

class MainApplication : Application() {

    override fun onCreate() {
        super.onCreate()
        AmplifyConfig.initialize(this)
        CoroutineScope(Dispatchers.Default).launch {
            val statsigDeferred = async { StatsigService.configure(application = this@MainApplication) }
            statsigDeferred.await()
            AnalyticsService.configure(application = this@MainApplication)
            DataDogService.configure(application = this@MainApplication)
        }
    }
}
