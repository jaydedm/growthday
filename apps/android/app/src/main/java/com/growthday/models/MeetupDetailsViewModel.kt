package com.growthday.models

import android.util.Log
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import aws.smithy.kotlin.runtime.time.Instant
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.EventRsvpParentType
import com.amplifyframework.datastore.generated.model.Meetup
import com.amplifyframework.datastore.generated.model.MeetupLiveState
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.models.DailyCallViewModel.SubscriptionConnectionState
import com.growthday.models.state.MeetupAction
import com.growthday.models.state.MeetupActionState
import com.growthday.models.state.MeetupDetailsState
import com.growthday.models.state.RSVPState
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.requests.createEventRsvp
import com.growthday.services.api.requests.deleteEventRsvp
import com.growthday.services.api.requests.getMeetup
import com.growthday.services.api.requests.joinMeetup
import com.growthday.services.api.requests.listUserProfile
import com.growthday.services.api.requests.meetupSubscription
import com.growthday.services.api.requests.startMeetup
import com.growthday.services.api.response.Response
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class MeetupDetailsViewModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase,
) : ViewModel() {

    private val meetupDetailsState = MutableStateFlow<Meetup?>(null)
    private val currentUserState = MutableStateFlow<Response<UserProfile?>>(Response.Loading)
    private val hostResponse = MutableStateFlow<UserProfile?>(null)
    private val rsvpState = MutableStateFlow(RSVPState())
    val meetupActionState = MutableStateFlow<MeetupActionState>(MeetupActionState.Idle)

    var profile: UserProfile? = null
    private val liveState = MutableStateFlow<MeetupLiveState?>(null)

    private var onMeetupUpdateSubscriptionJob: Job? = null
    private var onMeetupUpdateSubscriptionState by mutableStateOf(SubscriptionConnectionState.DISCONNECTED)

    val state: StateFlow<MeetupDetailsState> =
        combine(
            meetupDetailsState,
            currentUserState,
            hostResponse,
            rsvpState,
            liveState
        ) { meetupEvent, currentUserEvent, hostEvent, rsvpsEvent, liveStateEvent ->
            when (currentUserEvent) {
                is Response.Success -> {
                    profile = currentUserEvent.data
                    MeetupDetailsState.Data(
                        meetupTitle = meetupEvent?.title,
                        meetupAgenda = meetupEvent?.agenda.orEmpty(),
                        meetupDuration = meetupEvent?.duration,
                        meetupStartTime = meetupEvent?.startTime,
                        meetupCover = meetupEvent?.thumbnail?.url,
                        meetupShareUrl = meetupEvent?.getShareUrl(),
                        meetupLiveState = liveStateEvent ?: meetupEvent?.liveState,
                        isHost = currentUserEvent.data?.owner == meetupEvent?.getOwner(),
                        hostName = hostEvent?.displayName.orEmpty(),
                        hostAvatar = hostEvent?.profileImage?.s3Key.orEmpty(),
                        rsvpState = RSVPState(
                            hasRSVP = rsvpsEvent.hasRSVP,
                            meetupRSVPCount = rsvpsEvent.meetupRSVPCount
                        )
                    )
                }

                is Response.Error -> MeetupDetailsState.Initial.Error
                else -> MeetupDetailsState.Initial.Loading
            }
        }.stateIn(
            viewModelScope,
            SharingStarted.Lazily,
            MeetupDetailsState.Initial.Loading
        )

    fun initialize(slugId: String) {
        viewModelScope.launch {
            subscribe(slugId)
            loadData(slugId)
        }
    }

    private fun subscribe(slugId: String) {
        if (onMeetupUpdateSubscriptionState != SubscriptionConnectionState.DISCONNECTED) return

        onMeetupUpdateSubscriptionJob?.cancel()
        onMeetupUpdateSubscriptionJob = viewModelScope.launch {
            GrowthDayAPI.subscribe(meetupSubscription(slugId))
                ?.catch {
                    Log.e(DailyCallViewModel::class.java.name, it.message.orEmpty())
                }
                ?.collect { meetup ->
                    liveState.update {
                        meetup.data.liveState
                    }
                    updateRsvpState(
                        meetup = meetup.data,
                        profile = profile
                    )
                }
            onMeetupUpdateSubscriptionState = SubscriptionConnectionState.CONNECTED
        }
    }

    private fun updateRsvpState(
        meetup: Meetup,
        profile: UserProfile?,
    ) {
        rsvpState.update {
            RSVPState(
                meetupRSVPCount = meetup.rsvpCount,
                hasRSVP = meetup.hasRsvp(profile?.publicProfileId)
            )
        }
    }

    private suspend fun MeetupDetailsViewModel.loadData(slugId: String) {
        getMeetup(slugId)?.let { response ->
            meetupDetailsState.update {
                response
            }
            listUserProfile(response.getProfileId().orEmpty())?.let {
                hostResponse.value = it.items.firstOrNull()
            }
            getUserProfileUseCase.invoke().collect { userResponse ->
                updateRsvpState(
                    meetup = response,
                    profile = (userResponse as Response.Success).data
                )
                currentUserState.update {
                    userResponse
                }
            }
        }
    }

    fun onMeetupAction(meetupAction: MeetupAction, slugId: String) {
        when (meetupAction) {
            MeetupAction.JOIN -> onJoinMeetup(slugId)
            MeetupAction.START -> onStartMeetup(slugId)
            MeetupAction.RSVP -> onRSVPMeetup(slugId)
            else -> {
                // no-op
            }
        }
    }

    private fun onRSVPMeetup(slugId: String) {
        viewModelScope.launch {
            meetupActionState.value = MeetupActionState.Loading

            createEventRsvp(
                createdAt = Temporal.DateTime(Instant.now().toString()).format(),
                parentType = EventRsvpParentType.MEETUP.name,
                socialProofId = slugId,
                parentId = slugId,
                eventStartTime = meetupDetailsState.value?.startTime?.format().orEmpty()
            )?.let {
                meetupActionState.value = MeetupActionState.Idle
            } ?: kotlin.run {
                meetupActionState.value = MeetupActionState.Error
            }
        }
    }

    fun onCancelRSVP(slugId: String) {
        viewModelScope.launch {
            meetupActionState.value = MeetupActionState.Loading

            deleteEventRsvp(slugId)?.let {
                meetupActionState.value = MeetupActionState.Idle
            } ?: run {
                meetupActionState.value = MeetupActionState.Error
            }
        }
    }

    private fun onStartMeetup(slugId: String) {
        viewModelScope.launch {
            meetupActionState.value = MeetupActionState.Loading

            startMeetup(slugId)?.let {
                meetupActionState.value = MeetupActionState.NavigateToDailyScreen(
                    token = it.token,
                    url = it.url,
                )
            } ?: kotlin.run {
                meetupActionState.value = MeetupActionState.Error
            }
        }
    }

    private fun onJoinMeetup(slugId: String) {
        viewModelScope.launch {
            meetupActionState.value = MeetupActionState.Loading

            joinMeetup(slugId)?.let {
                meetupActionState.value = MeetupActionState.NavigateToDailyScreen(
                    token = it.token,
                    url = meetupDetailsState.value?.roomUrl,
                )
            } ?: run {
                meetupActionState.value = MeetupActionState.Error
            }
        }
    }

    fun reset() {
        meetupActionState.value = MeetupActionState.Idle
    }
}
