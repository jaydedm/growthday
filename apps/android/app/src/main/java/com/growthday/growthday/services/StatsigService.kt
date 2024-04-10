package com.growthday.growthday.services

import android.app.Application
import com.growthday.growthday.BuildConfig
import com.statsig.androidsdk.Statsig
import com.statsig.androidsdk.StatsigOptions

object StatsigService {
    suspend fun configure(application: Application) {
        val sdkKey = BuildConfig.STATSIG_CLIENT_KEY
        val options = StatsigOptions()
        options.setEnvironmentParameter("tier", "dev")
        Statsig.initialize(application, sdkKey, user = null, options)
    }
}


