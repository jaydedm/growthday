package com.growthday.services

import android.app.Application
import android.util.Log
import com.growthday.BuildConfig
import com.statsig.androidsdk.Statsig
import com.statsig.androidsdk.StatsigOptions

object StatsigService {
    suspend fun configure(application: Application) {
        val sdkKey = BuildConfig.STATSIG_CLIENT_KEY
        val options = StatsigOptions()
        options.setEnvironmentParameter("tier", "dev")
        try {
            Statsig.initialize(application, sdkKey, user = null, options)
        } catch (e: Exception) {
            Log.e("StatsigService", "Error initializing Statsig", e)
        }
    }

    fun store(key: ParameterStoreKey): String {
        val store = Statsig.getParameterStore("app_config")
        return store.getString(paramName = key.value, "") ?: ""
    }
}

enum class ParameterStoreKey(val value: String) {
    WEB_SUBSCRIPTION_MANAGEMENT_URL("webSubscriptionManagementUrl")
}
