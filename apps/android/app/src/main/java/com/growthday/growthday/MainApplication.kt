package com.growthday.growthday

import android.app.Application
import com.growthday.growthday.services.DataDogService
import com.growthday.growthday.services.StatsigService
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.utils.AmplifyConfig
import kotlinx.coroutines.runBlocking

class MainApplication : Application() {

    override fun onCreate() {
        super.onCreate()
        AmplifyConfig.initialize(this)
        runBlocking {
            StatsigService.configure(application = this@MainApplication)
            AnalyticsService.configure(application = this@MainApplication)
            DataDogService.configure(application = this@MainApplication)
        }
    }
}
