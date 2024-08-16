package com.growthday.services

import android.app.Application
import com.datadog.android.Datadog
import com.datadog.android.core.configuration.Configuration
import com.datadog.android.privacy.TrackingConsent
import com.datadog.android.rum.Rum
import com.datadog.android.ndk.NdkCrashReports
import com.datadog.android.rum.RumConfiguration
import com.statsig.androidsdk.Statsig
import org.jetbrains.annotations.NonNls

@NonNls
object DataDogService {

    fun configure(application: Application) {
        val dynamicConfig = Statsig.getConfig("elrond")
        val clientToken = dynamicConfig.getString("datadogClientTokenAndroid", "") ?: ""
        val appId = dynamicConfig.getString("datadogAppIDAndroid", "") ?: ""

        val dataDogConfiguration = Configuration.Builder(
            clientToken = clientToken,
            env = "dev",
        ).build()

        val rumConfiguration = RumConfiguration.Builder(appId)
            .trackUserInteractions()
            .build()

        Datadog.initialize(application, dataDogConfiguration, TrackingConsent.GRANTED)
        NdkCrashReports.enable()
        Rum.enable(rumConfiguration)
    }
}
