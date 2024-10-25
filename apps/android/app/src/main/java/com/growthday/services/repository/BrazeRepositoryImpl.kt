package com.growthday.services.repository

import android.content.Context
import com.braze.Braze
import com.braze.events.ContentCardsUpdatedEvent
import com.braze.events.IEventSubscriber
import com.growthday.domain.repository.BrazeRepository
import com.growthday.services.BrazeService
import dagger.hilt.android.qualifiers.ApplicationContext
import javax.inject.Inject

class BrazeRepositoryImpl @Inject constructor(
    @ApplicationContext private val context: Context
) : BrazeRepository {
    override fun subscribeToContentCardsUpdates(subscriber: IEventSubscriber<ContentCardsUpdatedEvent>) {
        BrazeService.subscribeToContentCardsUpdates(context, subscriber)
    }

    override fun <T> cancelSubscription(subscriber: IEventSubscriber<T>, eventClass: Class<T>) {
        BrazeService.cancelSubscription(context, subscriber, eventClass)
    }

    override fun identifyUser(userId: String) {
        val instance = Braze.getInstance(context)
        instance.changeUser(userId)  // TODO: Should only be called on sign in success
    }
}
