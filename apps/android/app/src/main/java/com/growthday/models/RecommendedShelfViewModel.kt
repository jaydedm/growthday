package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.braze.events.ContentCardsUpdatedEvent
import com.braze.events.IEventSubscriber
import com.braze.models.cards.Card
import com.growthday.domain.usecase.CancelBrazeSubscriptionUseCase
import com.growthday.domain.usecase.SubscribeToBrazeContentCardsUseCase
import com.growthday.enums.BrazeCardType
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class RecommendedShelfViewModel @Inject constructor(
    private val subscribeToBrazeContentCardsUseCase: SubscribeToBrazeContentCardsUseCase,
    private val cancelBrazeSubscriptionUseCase: CancelBrazeSubscriptionUseCase
) : ViewModel() {
    val contentCards = MutableStateFlow<List<Card>>(emptyList())

    private val cardSubscriber = IEventSubscriber<ContentCardsUpdatedEvent> { event ->
        contentCards.value =
            event.allCards.filter { it.extras["type"] == BrazeCardType.RECOMMENDED.label }
    }

    init {
        viewModelScope.launch {
            subscribeToBrazeContentCardsUseCase.invoke(cardSubscriber)
        }
    }

    fun cancelContentCardSubscription() {
        cancelBrazeSubscriptionUseCase.invoke(cardSubscriber, ContentCardsUpdatedEvent::class.java)
    }
}
