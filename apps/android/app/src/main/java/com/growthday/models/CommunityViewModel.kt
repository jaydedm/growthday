package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.api.graphql.model.ModelQuery
import com.amplifyframework.datastore.generated.model.SocialProof
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.models.state.CommunityState
import com.growthday.models.state.Tab
import com.growthday.models.state.TabState
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.requests.listMeetups
import com.growthday.services.api.requests.listUserProfile
import com.growthday.services.api.response.Response
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class CommunityViewModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase,
) : ViewModel() {

    private val meetupsListState = MutableStateFlow(emptyList<MeetupDetails>())
    private val tabState = MutableStateFlow(TabState())
    private val userResponse = MutableStateFlow<Response<UserProfile?>>(Response.Loading)

    val state: StateFlow<CommunityState> =
        combine(meetupsListState, tabState, userResponse) { list, tab, profile ->
            when (profile) {
                is Response.Success -> {
                    CommunityState.Data(
                        exploreMeetupList = list,
                        goingMeetupList = emptyList(),
                        hostingMeetupList = list.filter {
                            it.meetup.authorPublicProfileId == profile.data?.publicProfileId
                        },
                        tabState = tab
                    )
                }

                is Response.Error -> CommunityState.Initial.Error
                else -> CommunityState.Initial.Loading
            }

        }.stateIn(
            viewModelScope,
            SharingStarted.Lazily,
            CommunityState.Initial.Loading
        )

    fun initialize() {
        viewModelScope.launch {
            getUserProfileUseCase.invoke().collect { state ->
                listMeetups(limit = LIMIT)?.let { response ->
                    val meetupsDetails = response.map { meetup ->
                        val rsvpCount = getRsvps(meetup.slugId) ?: 0
                        val userProfile = getUserProfile(meetup.authorPublicProfileId)
                        MeetupDetails(
                            meetup = meetup,
                            rsvpCount = rsvpCount,
                            userProfile = userProfile
                        )
                    }

                    meetupsListState.update { meetupsDetails }
                    userResponse.value = state
                }
            }
        }
    }

    private suspend fun getRsvps(id: String): Int? =
        GrowthDayAPI.query(ModelQuery[SocialProof::class.java, id])?.rsvpCount

    suspend fun getUserProfile(id: String): UserProfile? = listUserProfile(id)?.items?.firstOrNull()

    fun onTabSelected(tab: Tab) {
        tabState.update { it.copy(selectedTab = tab) }
    }

    fun updateTopBarVisibility(isScrollingUp: Boolean) {
        tabState.update { it.copy(isTopBarVisible = isScrollingUp) }
    }

    companion object {
        private const val LIMIT = 15
    }
}


