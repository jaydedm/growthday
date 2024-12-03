package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import aws.smithy.kotlin.runtime.time.Instant
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.EventRsvpParentType
import com.amplifyframework.datastore.generated.model.Meetup
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.extensions.getOwner
import com.growthday.extensions.hasRsvp
import com.growthday.models.state.CommunityState
import com.growthday.models.state.RSVPActionState
import com.growthday.models.state.Tab
import com.growthday.models.state.TabState
import com.growthday.services.api.requests.createEventRsvp
import com.growthday.services.api.requests.listUserProfile
import com.growthday.services.api.requests.searchMeetups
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

    private val meetupsState = MutableStateFlow(emptyList<MeetupDetails>())
    private val tabState = MutableStateFlow(TabState())
    private val currentUseState = MutableStateFlow<Response<UserProfile?>>(Response.Loading)
    val rsvpState = MutableStateFlow<RSVPActionState>(RSVPActionState.Idle)
    var profile: UserProfile? = null

    val state: StateFlow<CommunityState> =
        combine(meetupsState, tabState, currentUseState) { list, tab, profileEvent ->
            when (profileEvent) {
                is Response.Success -> {
                    profile = profileEvent.data
                    CommunityState.Data(
                        exploreMeetupList = list,
                        goingMeetupList = list.filter { it.hasRsvp },
                        hostingMeetupList = list.filter { isHost(profileEvent.data, it.meetup) },
                        userProfileId = profileEvent.data?.publicProfileId.orEmpty(),
                        userAvatar = profileEvent.data?.profileImage?.url.orEmpty(),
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

    private fun isHost(profile: UserProfile?, meetup: Meetup) = profile?.owner == meetup.getOwner()

    fun initialize() {
        viewModelScope.launch {
            getUserProfileUseCase.invoke().collect { userResponse ->
                val meetups = searchMeetups().map { meetup ->
                    MeetupDetails(
                        meetup = meetup,
                        hasRsvp = meetup.hasRsvp(
                            (userResponse as? Response.Success)?.data?.publicProfileId
                        )
                    )
                }
                meetupsState.update {
                    meetups.sortedBy { it.meetup.startTime }
                }
                currentUseState.update { userResponse }
            }
        }
    }

    fun onCreateRSVP(meetup: Meetup) {
        viewModelScope.launch {
            rsvpState.value = RSVPActionState.Loading

            createEventRsvp(
                createdAt = Temporal.DateTime(Instant.now().toString()).format(),
                parentType = EventRsvpParentType.MEETUP.name,
                socialProofId = meetup.slugId,
                parentId = meetup.slugId,
                eventStartTime = meetup.startTime.format()
            )?.let {
                val index = meetupsState.value.indexOfFirst { it.meetup.slugId == meetup.slugId }
                if (index != -1) {
                    meetupsState.update { currentList ->
                        val updatedMeetupDetails = currentList[index].copy(
                            hasRsvp = true,
                            meetup = meetup.copyOfBuilder()
                                .title(meetup.title)
                                .visibility(meetup.visibility)
                                .agenda(meetup.agenda)
                                .liveState(meetup.liveState)
                                .roomUrl(meetup.roomUrl)
                                .startTime(meetup.startTime)
                                .duration(meetup.duration)
                                .rsvpCount((meetup.rsvpCount ?: 0).plus(RSVP_COUNT))
                                .slugId(meetup.slugId)
                                .build()
                        )
                        currentList.toMutableList().apply {
                            this[index] = updatedMeetupDetails
                        }
                    }
                }
                rsvpState.value = RSVPActionState.ShowGuidelines(meetup)
            } ?: run {
                rsvpState.value = RSVPActionState.Error
            }
        }
    }

    suspend fun getUserProfile(id: String): UserProfile? = listUserProfile(id)?.items?.firstOrNull()

    fun onTabSelected(tab: Tab) {
        tabState.update { it.copy(selectedTab = tab) }
    }

    fun reset() {
        rsvpState.value = RSVPActionState.Idle
    }

    companion object {
        private const val RSVP_COUNT = 1
    }
}


