package com.growthday.services

import android.app.Application
import android.content.Context
import com.braze.Braze
import com.braze.configuration.BrazeConfig
import com.braze.events.ContentCardsUpdatedEvent
import com.braze.events.IEventSubscriber
import com.growthday.enums.ParameterStoreKey

object BrazeService {
    fun configure(application: Application) {
        val apiKey = StatsigService.getString(ParameterStoreKey.BRAZE_API_KEY)
        val sdkEndpoint = StatsigService.getString(ParameterStoreKey.BRAZE_SDK_ENDPOINT)
        val config = BrazeConfig.Builder()
            .setApiKey(apiKey)
            .setCustomEndpoint(sdkEndpoint)
            .setSessionTimeout(5)
            .build()
        Braze.configure(application, config)
    }

    fun subscribeToContentCardsUpdates(
        context: Context,
        subscriber: IEventSubscriber<ContentCardsUpdatedEvent>
    ) {
        val instance = Braze.getInstance(context)
        instance.subscribeToContentCardsUpdates(subscriber)
        instance.requestContentCardsRefresh()
    }

    fun identifyUser(context: Context, userId: String) {
        val instance = Braze.getInstance(context)
        instance.changeUser(userId)  // TODO: Should only be called on sign in success
    }

    /**
     * Unsubscribe from update events for a given event class.
     * */
    fun <T> cancelSubscription(
        context: Context,
        subscriber: IEventSubscriber<T>,
        eventClass: Class<T>
    ) {
        Braze.getInstance(context).removeSingleSubscription(subscriber, eventClass)
    }
}
