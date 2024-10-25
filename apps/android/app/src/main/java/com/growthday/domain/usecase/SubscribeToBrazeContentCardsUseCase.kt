package com.growthday.domain.usecase

import com.braze.events.ContentCardsUpdatedEvent
import com.braze.events.IEventSubscriber
import com.growthday.domain.repository.BrazeRepository
import javax.inject.Inject

class SubscribeToBrazeContentCardsUseCase @Inject constructor(
    private val brazeRepository: BrazeRepository
) {
    fun invoke(subscriber: IEventSubscriber<ContentCardsUpdatedEvent>) {
        brazeRepository.subscribeToContentCardsUpdates(subscriber)
    }
}
