package com.growthday.models

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import aws.smithy.kotlin.runtime.time.Instant
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.EntityLiveState
import com.amplifyframework.datastore.generated.model.EventRsvpParentType
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.models.DailyCallViewModel.SubscriptionConnectionState
import com.growthday.models.state.EventDetailsState
import com.growthday.services.DataDogService
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.requests.createEventRsvp
import com.growthday.services.api.requests.deleteEventRsvp
import com.growthday.services.api.requests.eventSubscription
import com.growthday.services.api.requests.getEvent
import com.growthday.services.api.requests.getEventRsvp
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
class EventDetailsViewModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase,
) : ViewModel() {

    private val eventDetailsState = MutableStateFlow<Event?>(null)
    private val currentUserState = MutableStateFlow<Response<UserProfile?>>(Response.Loading)

    var profile: UserProfile? = null
    private val liveState = MutableStateFlow<EntityLiveState?>(null)
    private val eventRSVPState = MutableStateFlow(false)

    private var onEventUpdateSubscriptionJob: Job? = null
    private var onEventUpdateSubscriptionState by mutableStateOf(SubscriptionConnectionState.DISCONNECTED)

    val state: StateFlow<EventDetailsState> =
        combine(
            eventDetailsState,
            currentUserState,
            liveState,
            eventRSVPState
        ) { event, currentUserEvent, liveStateEvent, eventRSVP ->
            when (currentUserEvent) {
                is Response.Success -> {
                    profile = currentUserEvent.data
                    EventDetailsState.Data(
                        eventTitle = event?.title,
                        eventOverview = event?.description.orEmpty(),
                        eventDuration = event?.duration,
                        eventStartTime = event?.startTime,
                        eventCover = event?.images?.firstOrNull()?.url,
                        eventShareUrl = event?.shareUrl,
                        eventLiveState = liveStateEvent ?: event?.liveState,
                        eventRSVP = eventRSVP,
                        event = event
                    )
                }

                is Response.Error -> EventDetailsState.Initial.Error
                else -> EventDetailsState.Initial.Loading
            }
        }.stateIn(
            viewModelScope,
            SharingStarted.Lazily,
            EventDetailsState.Initial.Loading
        )

    fun initialize(id: String) {
        viewModelScope.launch {
            subscribe(id)
            loadData(id)
        }
    }

    private fun subscribe(id: String) {
        if (onEventUpdateSubscriptionState != SubscriptionConnectionState.DISCONNECTED) return

        onEventUpdateSubscriptionJob?.cancel()
        onEventUpdateSubscriptionJob = viewModelScope.launch {
            GrowthDayAPI.subscribe(eventSubscription(id))
                .catch {
                    DataDogService.logException(
                        message = "EventDetailsViewModel - Failed to process Update subscription event",
                        throwable = it
                    )
                    onEventUpdateSubscriptionState = SubscriptionConnectionState.DISCONNECTED
                }
                .collect { event ->
                    liveState.update {
                        event.data.eventEntityLiveStateResponse.liveState
                    }
                }
            onEventUpdateSubscriptionState = SubscriptionConnectionState.CONNECTED
        }
    }

    private suspend fun EventDetailsViewModel.loadData(id: String) {
        getEvent(id)?.let { response ->
            eventDetailsState.update {
                response
            }
            eventRSVPState.update {
                getEventRsvp(id) != null
            }
            getUserProfileUseCase.invoke().collect { userResponse ->
                currentUserState.update {
                    userResponse
                }
            }
        }
    }

    fun onRSVPMeetup(id: String) {
        viewModelScope.launch {
            createEventRsvp(
                createdAt = Temporal.DateTime(Instant.now().toString()).format(),
                parentType = EventRsvpParentType.EVENT.name,
                socialProofId = id,
                parentId = id,
                eventStartTime = eventDetailsState.value?.startTime?.format().orEmpty()
            )?.let {
                eventRSVPState.update { true }
            }
        }
    }

    fun onCancelRSVP(id: String) {
        viewModelScope.launch {
            deleteEventRsvp(id)?.let {
                eventRSVPState.update { false }
            }
        }
    }
}
