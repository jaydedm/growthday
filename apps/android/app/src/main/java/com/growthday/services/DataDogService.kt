package com.growthday.services

import android.app.Application
import com.datadog.android.Datadog
import com.datadog.android.core.configuration.Configuration
import com.datadog.android.ndk.NdkCrashReports
import com.datadog.android.privacy.TrackingConsent
import com.datadog.android.rum.Rum
import com.datadog.android.rum.RumConfiguration
import com.growthday.enums.AppEnvironment
import com.growthday.enums.ParameterStoreKey
import org.jetbrains.annotations.NonNls

@NonNls
object DataDogService {
    fun configure(application: Application) {
        val clientToken = StatsigService.getString(ParameterStoreKey.DATADOG_CLIENT_TOKEN)
        val appId = StatsigService.getString(ParameterStoreKey.DATADOG_APPLICATION_ID)
        val environment = AppEnvironment.load(application.applicationContext)

        val dataDogConfiguration = Configuration.Builder(
            clientToken = clientToken,
            env = environment.rawValue,
        ).build()

        val rumConfiguration = RumConfiguration.Builder(appId)
            .trackUserInteractions()
            .build()

        Datadog.initialize(application, dataDogConfiguration, TrackingConsent.GRANTED)
        NdkCrashReports.enable()
        Rum.enable(rumConfiguration)
    }

    fun identify(userId: String, email: String?) {
        Datadog.setUserInfo(id = userId, email = email)
    }
}
