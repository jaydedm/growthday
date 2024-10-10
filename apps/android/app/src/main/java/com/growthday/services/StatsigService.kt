package com.growthday.services

import android.app.Application
import android.util.Log
import com.growthday.BuildConfig
import com.growthday.enums.AppEnvironment
import com.statsig.androidsdk.Statsig
import com.statsig.androidsdk.StatsigOptions
import com.statsig.androidsdk.StatsigUser

object StatsigService {
    suspend fun configure(application: Application) {
        val sdkKey = BuildConfig.STATSIG_CLIENT_KEY
        val options = StatsigOptions()
        val appEnvironment = AppEnvironment.load(application.applicationContext)

        if (appEnvironment == AppEnvironment.DEV) {
            options.setEnvironmentParameter("tier", "dev")
        } else {
            options.setEnvironmentParameter("tier", "production")
        }

        try {
            Statsig.initialize(application, sdkKey, user = null, options)
        } catch (e: Exception) {
            Log.e("StatsigService", "Error initializing Statsig", e)
        }
    }

    suspend fun identify(userId: String, email: String?) {
        val user = StatsigUser(userId)
        user.email = email ?: ""
        Statsig.updateUser(user)
    }

    fun store(key: ParameterStoreKey): String {
        val store = Statsig.getParameterStore("app_config")
        return store.getString(paramName = key.value, "") ?: ""
    }
}

enum class ParameterStoreKey(val value: String) {
    WEB_SUBSCRIPTION_MANAGEMENT_URL("webSubscriptionManagementUrl"),
    BRAZE_API_KEY("brazeApiKey"),
    BRAZE_SDK_ENDPOINT("brazeSdkEndpoint"),
    DATADOG_APPLICATION_ID("datadogApplicationId"),
    DATADOG_CLIENT_TOKEN("datadogClientToken"),
    RUDDERSTACK_URL("rudderstackUrl"),
    RUDDERSTACK_KEY("rudderstackKey"),
    REVENUECAT_API_KEY("revenueCatApiKey")
}
