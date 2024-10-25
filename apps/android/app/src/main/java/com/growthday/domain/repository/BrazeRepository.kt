package com.growthday.domain.repository

import com.braze.events.ContentCardsUpdatedEvent
import com.braze.events.IEventSubscriber

interface BrazeRepository {
    fun subscribeToContentCardsUpdates(subscriber: IEventSubscriber<ContentCardsUpdatedEvent>)
    fun <T> cancelSubscription(subscriber: IEventSubscriber<T>, eventClass: Class<T>)
    fun identifyUser(userId: String)
}
