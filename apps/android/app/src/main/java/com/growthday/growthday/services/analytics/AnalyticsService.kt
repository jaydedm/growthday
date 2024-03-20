package com.growthday.growthday.services.analytics

import android.util.Log
import com.growthday.growthday.MainApplication
import com.rudderstack.android.sdk.core.RudderClient

class AnalyticsService(private val analytics: RudderClient? = MainApplication.analytics) {

    private val TAG = "AnalyticsService"
    private val noSharedInstanceError = "ERROR: Rudderstack Client has not been initialized"

    fun track(event: Trackable) {
        if (analytics != null) {
            try {
                analytics.track(event.eventName, event.properties)
            } catch (e: Exception) {
                Log.e(TAG, e.toString())
            }
        } else {
            Log.e(TAG, noSharedInstanceError)
        }
    }

    fun screen(screenName: String) {
        if (analytics != null) {
            try {
                analytics.screen(screenName)
            } catch (e: Exception) {
                Log.e(TAG, e.toString())
            }
        } else {
            Log.e(TAG, noSharedInstanceError)
        }
    }

    fun identify(userId: String) {
        if (analytics != null) {
            try {
                analytics.identify(userId)
            } catch (e: Exception) {
                Log.e(TAG, e.toString())
            }
        } else {
            Log.e(TAG, noSharedInstanceError)
        }
    }

    fun reset(clearAnonymousId: Boolean = false) {
        if (analytics != null) {
            try {
                analytics.reset(clearAnonymousId)
            } catch (e: Exception) {
                Log.e(TAG, e.toString())
            }
        } else {
            Log.e(TAG, noSharedInstanceError)
        }
    }

}



