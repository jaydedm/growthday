package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import aws.smithy.kotlin.runtime.time.Instant
import com.amplifyframework.api.graphql.model.ModelQuery
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.EventRSVPParentType
import com.amplifyframework.datastore.generated.model.Meetup
import com.amplifyframework.datastore.generated.model.SocialProof
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.models.state.CommunityState
import com.growthday.models.state.RSVPActionState
import com.growthday.models.state.Tab
import com.growthday.models.state.TabState
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.requests.createEventRSVP
import com.growthday.services.api.requests.getEventRSVP
import com.growthday.services.api.requests.listUserProfile
import com.growthday.services.api.requests.searchMeetups
import com.growthday.services.api.response.Response
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.async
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
    val rsvpState = MutableStateFlow<RSVPActionState>(RSVPActionState.Idle)
    var profile: UserProfile? = null

    val state: StateFlow<CommunityState> =
        combine(meetupsListState, tabState, userResponse) { list, tab, profileEvent ->
            when (profileEvent) {
                is Response.Success -> {
                    profile = profileEvent.data
                    CommunityState.Data(
                        exploreMeetupList = list,
                        goingMeetupList = list.filter { it.hasRsvp },
                        hostingMeetupList = list.filter { profileEvent.data?.owner == it.meetup.getOwner() },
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
            val initialState = async { fetchInitialState() }

            initialState.await()

            val fetchAuthors = async { fetchAuthorProfilesForMeetups() }
            val fetchRsvps = async { fetchRsvpsForMeetups() }

            fetchAuthors.await()
            fetchRsvps.await()
        }
    }

    private suspend fun fetchInitialState() {
        getUserProfileUseCase.invoke().collect { state ->
            val meetups = searchMeetups().map { meetup ->
                MeetupDetails(meetup = meetup)
            }

            meetupsListState.update { meetups }
            userResponse.value = state
        }
    }

    private fun fetchAuthorProfilesForMeetups() {
        meetupsListState.value.forEachIndexed { index, meetupDetails ->
            viewModelScope.launch {
                val userProfile = getUserProfile(meetupDetails.meetup.getProfileId().orEmpty())
                meetupsListState.update { currentList ->
                    val updatedList = currentList.toMutableList()
                    updatedList[index] = updatedList[index].copy(userProfile = userProfile)
                    updatedList
                }
            }
        }
    }

    private fun fetchRsvpsForMeetups() {
        meetupsListState.value.forEachIndexed { index, event ->
            viewModelScope.launch {
                val rsvpCount = getRsvps(event.meetup.slugId) ?: 0
                val hasRsvp = getEventRSVP(event.meetup.slugId)?.let { true } ?: run { false }
                meetupsListState.update { currentList ->
                    val updatedList = currentList.toMutableList()
                    updatedList[index] =
                        updatedList[index].copy(rsvpCount = rsvpCount, hasRsvp = hasRsvp)
                    updatedList
                }
            }
        }
    }

    fun onCreateRSVP(meetup: Meetup) {
        viewModelScope.launch {
            rsvpState.value = RSVPActionState.Loading
            createEventRSVP(
                createdAt = Temporal.DateTime(Instant.now().toString()).format(),
                parentType = EventRSVPParentType.MEETUP.name,
                socialProofId = meetup.slugId,
                parentId = meetup.slugId,
                userProfileId = profile?.publicProfileId.orEmpty()
            )?.let {
                meetupsListState.update { currentList ->
                    currentList.map { meetupDetails ->
                        if (meetupDetails.meetup.slugId == meetupDetails.meetup.slugId) {
                            meetupDetails.copy(
                                hasRsvp = true,
                                rsvpCount = (meetupDetails.rsvpCount ?: 0).plus(RSVP_COUNT)
                            )
                        } else {
                            meetupDetails
                        }
                    }
                }
                rsvpState.value = RSVPActionState.ShowGuidelines(meetup)
            } ?: kotlin.run {
                rsvpState.value = RSVPActionState.Error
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

    fun reset() {
        rsvpState.value = RSVPActionState.Idle
    }

    companion object {
        private const val RSVP_COUNT = 1
    }
}


