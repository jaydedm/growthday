package com.growthday.models

import android.content.Context
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.GrowthCoinTransactionSource
import com.amplifyframework.datastore.generated.model.GrowthCoinTransactionSourceEvent
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.domain.repository.GrowthLoopRepository
import com.growthday.domain.repository.RecentlyPlayedRepository
import com.growthday.domain.repository.StreaksRepository
import com.growthday.domain.usecase.GetDailyFireUseCase
import com.growthday.domain.usecase.GetDashboardCardsByDateUseCase
import com.growthday.domain.usecase.GetFeaturedVideoUseCase
import com.growthday.domain.usecase.GetGrowthLoopProgressUseCase
import com.growthday.domain.usecase.GetStreakStateUseCase
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.domain.usecase.IdentifyBrazeUserUseCase
import com.growthday.domain.usecase.StartGrowthLoopSubscriptionsUseCase
import com.growthday.domain.usecase.TrackGrowthLoopStepEventUseCase
import com.growthday.models.room.dao.GrowthLoopDao
import com.growthday.models.state.DashboardCardItemState
import com.growthday.models.state.DashboardCardState
import com.growthday.models.state.DashboardState
import com.growthday.models.state.GrowthLoopState
import com.growthday.models.state.ProfileState
import com.growthday.models.state.StreakState
import com.growthday.services.analytics.GrowthLoopEventType
import com.growthday.services.api.response.Response
import com.growthday.utils.formattedAsYYYYMMDD
import dagger.hilt.android.lifecycle.HiltViewModel
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.onEach
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.transformLatest
import kotlinx.coroutines.launch
import java.time.LocalDate
import java.time.ZoneId
import java.util.Date
import javax.inject.Inject

@HiltViewModel
class DashboardScreenModel @Inject constructor(
    @ApplicationContext private val context: Context,
    private val growthLoopDao: GrowthLoopDao,
    private val getUserProfileUseCase: GetUserProfileUseCase,
    private val growthLoopRepository: GrowthLoopRepository,
    private val recentlyPlayedRepository: RecentlyPlayedRepository,
    private val streakRepository: StreaksRepository,
    private val getDailyFireUseCase: GetDailyFireUseCase,
    private val getFeaturedVideoUseCase: GetFeaturedVideoUseCase,
    private val getGrowthLoopProgressUseCase: GetGrowthLoopProgressUseCase,
    private val getDashboardCardsByDateUseCase: GetDashboardCardsByDateUseCase,
    private val getStreakStateUseCase: GetStreakStateUseCase,
    private val startDashboardProgressSubscriptionUseCase: StartGrowthLoopSubscriptionsUseCase,
    private val identifyBrazeUserUseCase: IdentifyBrazeUserUseCase, // TODO: Should be done in AuthSession
    private val trackGrowthLoopStepEvent: TrackGrowthLoopStepEventUseCase
) : ViewModel() {
    private var growthCoinTransactionModel = GrowthCoinTransactionModel()
    private val streakState = MutableStateFlow<StreakState>(StreakState.Loading)
    private val mindsetCardState =
        MutableStateFlow<DashboardCardItemState>(DashboardCardItemState.Loading)
    private val checklistCardState =
        MutableStateFlow<DashboardCardItemState>(DashboardCardItemState.Loading)
    private val eveningReviewCardState =
        MutableStateFlow<DashboardCardItemState>(DashboardCardItemState.Loading)
    private val recentlyPlayed = recentlyPlayedRepository.items
    private val profileState = MutableStateFlow<ProfileState>(ProfileState.Initial.Loading)
    private val dailyFireState =
        MutableStateFlow<DashboardCardItemState>(DashboardCardItemState.Loading)
    private val featuredVideoState =
        MutableStateFlow<DashboardCardItemState>(DashboardCardItemState.Loading)
    private val growthLoopProgressState = MutableStateFlow<GrowthLoopState>(GrowthLoopState.Loading)
    private val isShowingCompletionModal = growthLoopRepository.isShowingCompletionModal

    private val shouldNotAddCoinsCallback: ShouldNotAddCoinsCallback =
        { _, mostRecentTransactionBySourceEvent, _ ->
            if (mostRecentTransactionBySourceEvent != null) {
                val coinsLastAwardedAt = mostRecentTransactionBySourceEvent.createdAt
                    .toDate()
                    .toInstant()
                    .atZone(ZoneId.of("UTC"))
                    .toLocalDate()
                    .atStartOfDay()

                val today = LocalDate
                    .now(ZoneId.of("UTC"))
                    .atStartOfDay()

                coinsLastAwardedAt.equals(today)
            } else {
                false
            }
        }

    private val growthLoopState = combine(
        growthLoopProgressState,
        isShowingCompletionModal
    ) { progress, modalVisible ->
        when (progress) {
            is GrowthLoopState.Data -> {
                GrowthLoopState.Data(
                    progress = progress.progress,
                    isShowingCompletionModal = modalVisible
                )
            }

            else -> progress
        }
    }

    private val cardState: StateFlow<DashboardCardState> = combine(
        dailyFireState,
        featuredVideoState,
        mindsetCardState,
        checklistCardState,
        eveningReviewCardState
    ) { dailyFire, featuredVideo, mindset, checklist, eveningReview ->
        DashboardCardState.Data(
            dailyFireState = dailyFire,
            featuredVideo = featuredVideo,
            mindsetCardState = mindset,
            checklistCardState = checklist,
            eveningReviewCardState = eveningReview
        )
    }.stateIn(
        viewModelScope,
        SharingStarted.Lazily,
        DashboardCardState.Loading
    )

    val state: StateFlow<DashboardState> = combine(
        profileState,
        growthLoopState,
        streakState,
        recentlyPlayed,
        cardState,
    ) { profile, growthLoop, streaks, recentlyPlayed, cards ->
        DashboardState.Data(
            profileState = profile,
            streakState = streaks,
            recentlyPlayed = recentlyPlayed,
            dashboardCardState = cards,
            growthLoopState = growthLoop
        )
    }.stateIn(
        viewModelScope,
        SharingStarted.Lazily,
        DashboardState.Data(
            profileState = ProfileState.Initial.Loading,
            streakState = StreakState.Loading,
            recentlyPlayed = emptyList(),
            dashboardCardState = DashboardCardState.Loading,
            growthLoopState = GrowthLoopState.Loading
        )
    )

    init {
        viewModelScope.launch {
            fetchUserProfile()
            getGrowthLoopProgressUseCase.invoke()
            fetchDashboardStreakData()
            fetchDashboardCards()
            if (recentlyPlayed.value == null) {
                recentlyPlayedRepository.prepare()
            }
            startDashboardProgressSubscriptionUseCase.invoke()
            observeGrowthLoopState()
        }
    }

    fun hideGrowthLoopCompletionModal() {
        viewModelScope.launch {
            growthLoopRepository.hideCompletionModal()
        }
    }

    fun updateStreakState() {
        viewModelScope.launch {
            (streakState.value as? StreakState.Data)?.let {
                streakState.value = streakRepository.updateStreakState(it)
            }
        }
    }

    fun awardGrowthCoins() {
        viewModelScope.launch {
            growthCoinTransactionModel.createGrowthCoinTransaction(
                coinsAdded = 5,
                source = GrowthCoinTransactionSource.DASHBOARD,
                sourceEvent = GrowthCoinTransactionSourceEvent.GROWTH_LOOP_COMPLETED,
                shouldNotAddCoinsCallback = shouldNotAddCoinsCallback
            )
        }
    }

    fun recordGrowthLoopStepStarted(stepId: String) {
        viewModelScope.launch {
            trackGrowthLoopStepEvent.invoke(
                cardId = stepId,
                eventType = GrowthLoopEventType.TASK_STARTED
            )
        }
    }

    private suspend fun fetchDashboardStreakData() {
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

    private suspend fun fetchDashboardCards() {
        getDashboardCardsByDateUseCase.invoke(Date()).collectLatest { response ->
            when (response) {
                is Response.Loading -> {}

                is Response.Success -> {
                    response.data.forEach { cardItemModel ->
                        when (cardItemModel.order) {
                            1 -> {
                                cardItemModel.entityId?.let {
                                    getDailyFireUseCase.invoke(it).collect { response ->
                                        dailyFireState.value = when (response) {
                                            is Response.Loading -> DashboardCardItemState.Loading
                                            is Response.Success -> DashboardCardItemState.from(
                                                cardItemModel = cardItemModel,
                                                entity = response.data
                                            )

                                            is Response.Error -> DashboardCardItemState.Error
                                        }
                                    }
                                }
                            }

                            2 -> {
                                mindsetCardState.value = DashboardCardItemState.from(cardItemModel)
                            }

                            3 -> {
                                checklistCardState.value =
                                    DashboardCardItemState.from(cardItemModel)
                            }

                            4 -> {
                                cardItemModel.entityId?.let {
                                    getFeaturedVideoUseCase.invoke(it).collect { response ->
                                        featuredVideoState.value = when (response) {
                                            is Response.Loading -> DashboardCardItemState.Loading
                                            is Response.Success -> DashboardCardItemState.from(
                                                cardItemModel = cardItemModel,
                                                entity = response.data
                                            )

                                            is Response.Error -> DashboardCardItemState.Error
                                        }
                                    }
                                }
                            }

                            5 -> {
                                eveningReviewCardState.value =
                                    DashboardCardItemState.from(cardItemModel)
                            }
                        }
                    }
                }

                is Response.Error -> {}
            }
        }
    }

    private suspend fun fetchUserProfile() {
        getUserProfileUseCase.invoke().collect { response ->
            profileState.value = when (response) {
                is Response.Loading -> ProfileState.Initial.Loading
                is Response.Success -> {
                    identifyBrazeUserUseCase.invoke(response.data.owner) // TODO: Should be done in auth model
                    ProfileState.Data(profile = response.data)
                }

                is Response.Error -> ProfileState.Initial.Error
            }
        }
    }

    @OptIn(ExperimentalCoroutinesApi::class)
    private suspend fun observeGrowthLoopState() {
        val userId = Amplify.Auth.getCurrentUser().userId
        try {
            growthLoopDao
                .getGrowthLoopProgressFlow(userId, Date().formattedAsYYYYMMDD())
                .onEach { growthLoop ->
                    println("DB Update received: $growthLoop")
                }
                .transformLatest { progress ->
                    progress?.let {
                        emit(
                            GrowthLoopState.Data(
                                it,
                            )
                        )
                    }
                }
                .stateIn(
                    scope = viewModelScope,
                    started = SharingStarted.WhileSubscribed(5000),
                    initialValue = GrowthLoopState.Loading
                )
                .collectLatest { state ->
                    growthLoopProgressState.value = state
                }
        } catch (e: Exception) {
            println("Error in observeGrowthLoopState: $e")
            growthLoopProgressState.value = GrowthLoopState.Error
        }
    }
}
