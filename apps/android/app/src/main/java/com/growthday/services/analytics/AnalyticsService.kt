package com.growthday.services.analytics

import android.app.Application
import com.growthday.enums.ParameterStoreKey
import com.growthday.services.StatsigService
import com.rudderstack.android.sdk.core.RudderClient
import com.rudderstack.android.sdk.core.RudderConfig
import com.rudderstack.android.sdk.core.RudderTraits

// TODO: Events should not be triggered on lifecycle change (ie, screen rotation)
object AnalyticsService {
    private var analytics: RudderClient? = null

    fun configure(application: Application) {
        val dataPlaneUrl = StatsigService.getString(ParameterStoreKey.RUDDERSTACK_URL)
        val writeKey = StatsigService.getString(ParameterStoreKey.RUDDERSTACK_KEY)

        analytics = RudderClient.getInstance(
            application,
            writeKey,
            RudderConfig.Builder()
                .withDataPlaneUrl(dataPlaneUrl)
                .withTrackLifecycleEvents(true)
                .withNewLifecycleEvents(true)
                .build()
        )
    }

    fun track(event: Trackable) {
        analytics?.track(event.eventName, event.properties)
    }

    fun screen(screenName: String) {
        analytics?.apply {
            identify(RudderTraits().put("Current Screen", screenName))
            screen(screenName)
        }
    }

    fun identify(
        userUuid: String,
        email: String?,
        firstName: String?,
        lastName: String?,
        phone: String?
    ) {
        val rudderTraits = RudderTraits().apply {
            putEmail(email)
            putFirstName(firstName)
            putLastName(lastName)
            putPhone(phone)
        }
        analytics?.identify(userUuid, rudderTraits, null)
    }

    fun reset(clearAnonymousId: Boolean = false) {
        analytics?.reset(clearAnonymousId)
    }
}
