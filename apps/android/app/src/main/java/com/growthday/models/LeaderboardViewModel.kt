package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.UserProfile
import com.braze.events.ContentCardsUpdatedEvent
import com.braze.events.IEventSubscriber
import com.braze.models.cards.Card
import com.growthday.domain.repository.LeaderboardRepository
import com.growthday.domain.repository.StreaksRepository
import com.growthday.domain.usecase.CancelBrazeSubscriptionUseCase
import com.growthday.domain.usecase.GetReferralsInfoUseCase
import com.growthday.domain.usecase.GetStreakStateUseCase
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.domain.usecase.SubscribeToBrazeContentCardsUseCase
import com.growthday.domain.usecase.UpsertReferralProfileUseCase
import com.growthday.enums.BrazeCardType
import com.growthday.enums.LeaderboardType
import com.growthday.models.state.LeaderboardState
import com.growthday.models.state.Leaderboards
import com.growthday.models.state.LeaderboardsUIState
import com.growthday.models.state.ReferralInfoState
import com.growthday.models.state.StreakState
import com.growthday.models.state.SyncLeaderboardsState
import com.growthday.services.api.response.Response
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.util.Date
import javax.inject.Inject

@HiltViewModel
class LeaderboardViewModel @Inject constructor(
    private val leaderboardRepository: LeaderboardRepository,
    private val getStreakStateUseCase: GetStreakStateUseCase,
    private val streakRepository: StreaksRepository,
    private val subscribeToBrazeContentCardsUseCase: SubscribeToBrazeContentCardsUseCase,
    private val cancelBrazeSubscriptionUseCase: CancelBrazeSubscriptionUseCase,
    private val getUserProfileUseCase: GetUserProfileUseCase,
    private val getReferralsInfoUseCase: GetReferralsInfoUseCase,
    private val upsertReferralProfileUseCase: UpsertReferralProfileUseCase,
) : ViewModel() {
    val userProfile = MutableStateFlow<UserProfile?>(null)
    val referralInfo = MutableStateFlow<ReferralInfoState>(ReferralInfoState.Loading)
    private val incentiveCard = MutableStateFlow<Card?>(null)
    private val selectedDateState = MutableStateFlow<Date>(Date())
    private val streakState = MutableStateFlow<StreakState>(StreakState.Loading)
    private val uiState = MutableStateFlow(LeaderboardsUIState())
    private val ownerLeaderboardState =
        MutableStateFlow<SyncLeaderboardsState>(SyncLeaderboardsState.Loading)
    private val streaksLeaderboardState =
        MutableStateFlow<SyncLeaderboardsState>(SyncLeaderboardsState.Loading)
    private val coinsLeaderboardState =
        MutableStateFlow<SyncLeaderboardsState>(SyncLeaderboardsState.Loading)
    private val referralsLeaderboardState =
        MutableStateFlow<SyncLeaderboardsState>(SyncLeaderboardsState.Loading)
    private val brazeCardSubscriber = IEventSubscriber<ContentCardsUpdatedEvent> { event ->
        event.allCards.firstOrNull { it.extras["type"] == BrazeCardType.STREAKS.label }?.let {
            incentiveCard.value = it
        }
    }

    private val leaderboards: StateFlow<Leaderboards> = combine(
        ownerLeaderboardState,
        streaksLeaderboardState,
        coinsLeaderboardState,
        referralsLeaderboardState,
    ) { ownerLeaderboard, streaksLeaderboard, coinsLeaderboard, referralsLeaderboard ->
        Leaderboards.Data(
            ownerLeaderboard = ownerLeaderboard,
            streaksLeaderboard = streaksLeaderboard,
            coinsLeaderboard = coinsLeaderboard,
            referralsLeaderboard = referralsLeaderboard,
        )
    }.stateIn(
        viewModelScope,
        SharingStarted.Lazily,
        Leaderboards.Loading
    )

    val state: StateFlow<LeaderboardState> = combine(
        leaderboards,
        uiState,
        selectedDateState,
        streakState,
        incentiveCard
    ) { leaderboards, uiState, selectedDate, streakState, card ->
        LeaderboardState.Data(
            leaderboards = leaderboards,
            uiState = uiState,
            selectedMonth = selectedDate,
            streakState = streakState,
            incentiveCard = card
        )
    }.stateIn(
        viewModelScope,
        SharingStarted.Lazily,
        LeaderboardState.Loading
    )

    fun refresh() {
        viewModelScope.launch {
            subscribeToBrazeContentCardsUseCase.invoke(brazeCardSubscriber)
            getStreakData()
            getUserProfile()
            getOwnerLeaderboard()
            getStreaksLeaderboard()
            getCoinsLeaderboard()
            getReferralsLeaderboard()
            getReferralInfo()
        }
    }

    suspend fun getStreakData() {
        getStreakStateUseCase.invoke().collect {
            when (it) {
                is Response.Loading -> {}
                is Response.Error -> {}
                is Response.Success -> {
                    streakState.value = it.data
                }
            }
        }
    }

    suspend fun getUserProfile() {
        getUserProfileUseCase.invoke().collect {
            when (it) {
                is Response.Success -> {
                    userProfile.value = it.data
                }

                else -> {}
            }
        }
    }

    fun upsertReferralProfile(
        paypalEmail: String,
        referralCode: String,
    ) {
        viewModelScope.launch {
            val updatedProfile = upsertReferralProfileUseCase.invoke(paypalEmail, referralCode)
            if (updatedProfile != null) {
                (referralInfo.value as? ReferralInfoState.Data)?.let {
                    referralInfo.value = ReferralInfoState.Data(
                        updatedProfile,
                        it.referralEarningsSummary
                    )
                }
            }
        }
    }

    suspend fun getReferralInfo() {
        getReferralsInfoUseCase.invoke().collect {
            referralInfo.value = when (it) {
                is Response.Success -> {
                    ReferralInfoState.Data(it.data.referralProfile, it.data.referralEarningsSummary)
                }

                is Response.Loading -> {
                    ReferralInfoState.Loading
                }

                is Response.Error -> {
                    ReferralInfoState.Error
                }
            }
        }
    }

    suspend fun getOwnerLeaderboard() {
        leaderboardRepository.getOwnerLeaderboard(selectedDateState.value).collect {
            ownerLeaderboardState.value = when (it) {
                is Response.Loading -> SyncLeaderboardsState.Loading
                is Response.Error -> SyncLeaderboardsState.Error
                is Response.Success -> SyncLeaderboardsState.Data(it.data)
            }
        }
    }

    suspend fun getStreaksLeaderboard() {
        leaderboardRepository.getStreaksLeaderboard(selectedDateState.value).collect {
            streaksLeaderboardState.value = when (it) {
                is Response.Loading -> SyncLeaderboardsState.Loading
                is Response.Error -> SyncLeaderboardsState.Error
                is Response.Success -> SyncLeaderboardsState.Data(it.data)
            }
        }
    }

    suspend fun getCoinsLeaderboard() {
        leaderboardRepository.getCoinsLeaderboard(selectedDateState.value).collect {
            coinsLeaderboardState.value = when (it) {
                is Response.Loading -> SyncLeaderboardsState.Loading
                is Response.Error -> SyncLeaderboardsState.Error
                is Response.Success -> SyncLeaderboardsState.Data(it.data)
            }
        }
    }

    suspend fun getReferralsLeaderboard() {
        leaderboardRepository.getReferralsLeaderboard(selectedDateState.value).collect {
            referralsLeaderboardState.value = when (it) {
                is Response.Loading -> SyncLeaderboardsState.Loading
                is Response.Error -> SyncLeaderboardsState.Error
                is Response.Success -> SyncLeaderboardsState.Data(it.data)
            }
        }
    }

    fun setSelectedMonth(month: Date) {
        selectedDateState.value = month
        viewModelScope.launch {
            getStreaksLeaderboard()
        }
    }

    fun loadMoreStreaksLeaderboards() {
        viewModelScope.launch {
            combine(
                leaderboardRepository.loadMoreStreaksLeaderboards(selectedDateState.value).map {
                    when (it) {
                        is Response.Loading -> {}
                        is Response.Error -> {}
                        is Response.Success -> SyncLeaderboardsState.Data(it.data)
                    }
                },
                streaksLeaderboardState
            ) { newStreaks, oldStreaks ->
                if (
                    newStreaks is SyncLeaderboardsState.Data &&
                    oldStreaks is SyncLeaderboardsState.Data
                ) {
                    val updatedItems = (oldStreaks.items + newStreaks.items)
                        .distinctBy { Pair(it.owner, it.month) }
                        .take(LEADERBOARD_LIMIT)
                    SyncLeaderboardsState.Data(updatedItems)
                } else {
                    oldStreaks
                }
            }.collect {
                streaksLeaderboardState.value = it
            }
        }
    }

    fun loadMoreCoinsLeaderboards() {
        viewModelScope.launch {
            combine(
                leaderboardRepository.loadMoreCoinsLeaderboards(selectedDateState.value).map {
                    when (it) {
                        is Response.Loading -> SyncLeaderboardsState.Loading
                        is Response.Error -> SyncLeaderboardsState.Error
                        is Response.Success -> SyncLeaderboardsState.Data(it.data)
                    }
                },
                coinsLeaderboardState
            ) { newCoins, oldCoins ->
                if (newCoins is SyncLeaderboardsState.Data && oldCoins is SyncLeaderboardsState.Data) {
                    val updatedItems = (oldCoins.items + newCoins.items)
                        .distinctBy { Pair(it.owner, it.month) }
                        .take(LEADERBOARD_LIMIT)
                    SyncLeaderboardsState.Data(updatedItems)
                } else {
                    oldCoins
                }
            }.collect {
                coinsLeaderboardState.value = it
            }
        }
    }

    fun loadMoreReferralsLeaderboards() {
        viewModelScope.launch {
            combine(
                leaderboardRepository.loadMoreReferralsLeaderboards(selectedDateState.value).map {
                    when (it) {
                        is Response.Loading -> SyncLeaderboardsState.Loading
                        is Response.Error -> SyncLeaderboardsState.Error
                        is Response.Success -> SyncLeaderboardsState.Data(it.data)
                    }
                },
                referralsLeaderboardState
            ) { newReferrals, oldReferrals ->
                if (newReferrals is SyncLeaderboardsState.Data && oldReferrals is SyncLeaderboardsState.Data) {
                    val updatedItems = (oldReferrals.items + newReferrals.items).distinctBy {
                        Pair(it.owner, it.month)
                    }
                    SyncLeaderboardsState.Data(updatedItems)
                } else {
                    oldReferrals
                }
            }.collect {
                referralsLeaderboardState.value = it
            }
        }
    }

    fun setSelectedTab(tab: LeaderboardType) {
        uiState.value = uiState.value.copy(selectedTab = tab)
    }

    override fun onCleared() {
        cancelBrazeSubscriptionUseCase.invoke(
            brazeCardSubscriber,
            ContentCardsUpdatedEvent::class.java
        )
    }

    companion object {
        const val LEADERBOARD_LIMIT = 100
    }
}
