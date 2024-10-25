package com.growthday.domain.usecase

import com.braze.events.IEventSubscriber
import com.growthday.domain.repository.BrazeRepository
import javax.inject.Inject

class CancelBrazeSubscriptionUseCase @Inject constructor(
    private val brazeRepository: BrazeRepository
) {
    fun <T> invoke(subscriber: IEventSubscriber<T>, eventClass: Class<T>) {
        brazeRepository.cancelSubscription(subscriber, eventClass)
    }
}
