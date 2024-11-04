package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.growthday.domain.repository.RecentlyPlayedRepository
import com.growthday.domain.usecase.GetDailyFireUseCase
import com.growthday.domain.usecase.GetFeaturedVideoUseCase
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.domain.usecase.IdentifyBrazeUserUseCase
import com.growthday.models.state.DailyFireState
import com.growthday.models.state.DashboardState
import com.growthday.models.state.FeaturedVideoState
import com.growthday.models.state.ProfileState
import com.growthday.services.api.response.Response
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class DashboardScreenModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase,
    private val recentlyPlayedRepository: RecentlyPlayedRepository,
    private val getDailyFireUseCase: GetDailyFireUseCase,
    private val getFeaturedVideoUseCase: GetFeaturedVideoUseCase,
    private val identifyBrazeUserUseCase: IdentifyBrazeUserUseCase, // TODO: Should be done in AuthSession
) : ViewModel() {

    private val recentlyPlayed = recentlyPlayedRepository.items
    private val profileState = MutableStateFlow<ProfileState>(ProfileState.Initial.Loading)
    private val dailyFireState = MutableStateFlow<DailyFireState>(DailyFireState.Loading)
    private val featuredVideoState =
        MutableStateFlow<FeaturedVideoState>(FeaturedVideoState.Loading)

    val state: StateFlow<DashboardState> = combine(
        profileState,
        recentlyPlayed,
        dailyFireState,
        featuredVideoState
    ) { profile, recentlyPlayed, dailyFire, featuredVideo ->
        DashboardState.Data(
            profileState = profile,
            dailyFireState = dailyFire,
            featuredVideoState = featuredVideo,
            recentlyPlayed = recentlyPlayed
        )
    }.stateIn(
        viewModelScope,
        SharingStarted.Lazily,
        DashboardState.Data(
            profileState = ProfileState.Initial.Loading,
            dailyFireState = DailyFireState.Loading,
            featuredVideoState = FeaturedVideoState.Loading,
            recentlyPlayed = null
        )
    )

    init {
        viewModelScope.launch {
            if (recentlyPlayed.value == null) {
                recentlyPlayedRepository.prepare()
            }
            fetchUserProfile()
            fetchDailyFire()
            fetchFeaturedVideo()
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

    private suspend fun fetchDailyFire() {
        getDailyFireUseCase.invoke().collect { response ->
            dailyFireState.value = when (response) {
                is Response.Loading -> DailyFireState.Loading
                is Response.Success -> DailyFireState.Data(response.data)
                is Response.Error -> DailyFireState.Error
            }
        }
    }

    private suspend fun fetchFeaturedVideo() {
        getFeaturedVideoUseCase.invoke().collect { response ->
            featuredVideoState.value = when (response) {
                is Response.Loading -> FeaturedVideoState.Loading
                is Response.Success -> FeaturedVideoState.Data(response.data)
                is Response.Error -> FeaturedVideoState.Error
            }
        }
    }
}
