package com.growthday.models

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import aws.smithy.kotlin.runtime.time.Instant
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.EventRsvpParentType
import com.amplifyframework.datastore.generated.model.MeetupLiveState
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.models.DailyCallViewModel.SubscriptionConnectionState
import com.growthday.models.state.MeetupAction
import com.growthday.models.state.MeetupActionState
import com.growthday.models.state.MeetupDetailsState
import com.growthday.models.state.MeetupRSVPState
import com.growthday.services.DataDogService
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.requests.createEventRsvp
import com.growthday.services.api.requests.deleteEventRsvp
import com.growthday.services.api.requests.getEventRsvp
import com.growthday.services.api.requests.getMeetup
import com.growthday.services.api.requests.joinMeetup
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
    private val hostResponse = MutableStateFlow<Pair<String?, String?>?>(null)
    private val meetupRsvpState = MutableStateFlow(MeetupRSVPState())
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
            meetupRsvpState,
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
                        isHost = currentUserEvent.data?.owner == meetupEvent?.author?.owner,
                        hostName = hostEvent?.first.orEmpty(),
                        hostAvatar = hostEvent?.second.orEmpty(),
                        rsvpState = MeetupRSVPState(
                            hasRSVP = rsvpsEvent.hasRSVP,
                            count = rsvpsEvent.count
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

    fun initialize(id: String) {
        viewModelScope.launch {
            subscribe(id)
            loadData(id)
        }
    }

    private fun subscribe(id: String) {
        if (onMeetupUpdateSubscriptionState != SubscriptionConnectionState.DISCONNECTED) return

        onMeetupUpdateSubscriptionJob?.cancel()
        onMeetupUpdateSubscriptionJob = viewModelScope.launch {
            GrowthDayAPI.subscribe(meetupSubscription(id))
                .catch { e ->
                    DataDogService.logException(
                        message = "MeetupDetailsViewModel - Failed to process Update subscription event",
                        throwable = e
                    )
                    onMeetupUpdateSubscriptionState = SubscriptionConnectionState.DISCONNECTED
                }
                .collect { meetup ->
                    val data = meetup.data
                    data.liveState?.let { state ->
                        liveState.update { state }
                    }
                    meetup.data.rsvpCount?.let { count ->
                        meetupRsvpState.update {
                            MeetupRSVPState(
                                count = count,
                                hasRSVP = it.hasRSVP
                            )
                        }
                    }
                }
            onMeetupUpdateSubscriptionState = SubscriptionConnectionState.CONNECTED
        }
    }

    private suspend fun MeetupDetailsViewModel.loadData(id: String) {
        getMeetup(id)?.let { response ->
            meetupDetailsState.update {
                response
            }
            hostResponse.value = Pair(
                response.author?.displayName,
                response.author?.profileImage?.url
            )
            getUserProfileUseCase.invoke().collect { userResponse ->
                meetupRsvpState.update {
                    loadRsvp(response.rsvpCount, id)
                }
                currentUserState.update {
                    userResponse
                }
            }
        }
    }

    private suspend fun loadRsvp(rsvpCount: Int?, id: String): MeetupRSVPState {
        return MeetupRSVPState(
            count = rsvpCount ?: 0,
            hasRSVP = getEventRsvp(id) != null
        )
    }

    fun onMeetupAction(meetupAction: MeetupAction, id: String) {
        when (meetupAction) {
            MeetupAction.JOIN -> onJoinMeetup(id)
            MeetupAction.START -> onStartMeetup(id)
            MeetupAction.RSVP -> onRSVPMeetup(id)
            else -> {
                // no-op
            }
        }
    }

    private fun onRSVPMeetup(id: String) {
        viewModelScope.launch {
            meetupActionState.value = MeetupActionState.Loading

            val meetup = meetupDetailsState.value
            createEventRsvp(
                createdAt = Temporal.DateTime(Instant.now().toString()).format(),
                parentType = EventRsvpParentType.MEETUP.name,
                meetupId = id,
                parentId = id,
                eventStartTime = meetup?.startTime?.format().orEmpty()
            )?.let {
                meetupActionState.value = MeetupActionState.Idle
                meetupRsvpState.update {
                    loadRsvp(meetup?.rsvpCount, id)
                }
            } ?: kotlin.run {
                meetupActionState.value = MeetupActionState.Error
            }
        }
    }

    fun onCancelRSVP(id: String) {
        viewModelScope.launch {
            meetupActionState.value = MeetupActionState.Loading

            val meetup = meetupDetailsState.value
            deleteEventRsvp(id)?.let {
                meetupActionState.value = MeetupActionState.Idle
                meetupRsvpState.update {
                    loadRsvp(meetup?.rsvpCount, id)
                }
            } ?: run {
                meetupActionState.value = MeetupActionState.Error
            }
        }
    }

    private fun onStartMeetup(id: String) {
        viewModelScope.launch {
            meetupActionState.value = MeetupActionState.Loading

            startMeetup(id)?.let {
                meetupActionState.value = MeetupActionState.NavigateToDailyScreen(
                    token = it.token,
                    url = it.url,
                )
            } ?: kotlin.run {
                meetupActionState.value = MeetupActionState.Error
            }
        }
    }

    private fun onJoinMeetup(id: String) {
        viewModelScope.launch {
            meetupActionState.value = MeetupActionState.Loading

            joinMeetup(id)?.let {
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
