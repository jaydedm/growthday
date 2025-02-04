package com.growthday.models

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import co.daily.model.Participant
import co.daily.settings.InputSettings
import com.amplifyframework.datastore.generated.model.MeetupLiveState
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.models.state.DailyCallState
import com.growthday.models.state.EndCallState
import com.growthday.models.state.ParticipantsState
import com.growthday.models.state.SettingsState
import com.growthday.services.DataDogService
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.requests.endMeetup
import com.growthday.services.api.requests.getMeetup
import com.growthday.services.api.requests.meetupSubscription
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
class DailyCallViewModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase,
) : ViewModel() {

    private val meetupDetailsState = MutableStateFlow<Meetup?>(null)
    private val userState = MutableStateFlow<Response<UserProfile?>>(Response.Loading)
    private val settingsState = MutableStateFlow(SettingsState())
    private val participantsState = MutableStateFlow(
        ParticipantsState(
            currentParticipant = ParticipantDetails.defaultLocal,
            visibleParticipants = emptyList(),
            allParticipants = emptyList()
        )
    )
    val endCallState = MutableStateFlow<EndCallState>(EndCallState.Initial.Idle)
    private var onMeetupUpdateSubscriptionJob: Job? = null
    private var onMeetupUpdateSubscriptionState by mutableStateOf(SubscriptionConnectionState.DISCONNECTED)

    val state: StateFlow<DailyCallState> =
        combine(
            meetupDetailsState,
            userState,
            participantsState,
            settingsState
        ) { meetupEvent, userEvent, participantsEvent, settingsEvent ->
            when (userEvent) {
                is Response.Success -> {
                    DailyCallState.Data(
                        meetup = meetupEvent,
                        displayName = userEvent.data?.displayName,
                        participantsState = participantsEvent.copy(
                            allParticipants = listOf(participantsEvent.currentParticipant) + participantsEvent.visibleParticipants
                        ),
                        settingsState = settingsEvent,
                        isHost = userEvent.data?.owner == meetupEvent?.author?.owner
                    )
                }

                Response.Loading -> DailyCallState.Initial.Loading
                is Response.Error -> DailyCallState.Initial.Error
            }
        }.stateIn(
            viewModelScope,
            SharingStarted.Lazily,
            DailyCallState.Initial.Loading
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
                        message = "DailyCallViewModel - Failed to process Update subscription event",
                        throwable = e
                    )
                    onMeetupUpdateSubscriptionState = SubscriptionConnectionState.DISCONNECTED
                }
                .collect { response ->
                    val data = response.data
                    if (data.liveState == MeetupLiveState.ENDED || data.liveState == MeetupLiveState.CANCELED) {
                        endCallState.value = EndCallState.Success
                    }
                }
            onMeetupUpdateSubscriptionState = SubscriptionConnectionState.CONNECTED
        }
    }

    private suspend fun loadData(id: String) {
        getUserProfileUseCase.invoke().collect { userResponse ->
            getMeetup(id)?.let { entityResponse ->
                userState.update { userResponse }
                meetupDetailsState.update { entityResponse }
            }
        }
    }

    fun addParticipant(participant: Participant) {
        val participantDetails = ParticipantDetails.from(participant)
        updateCallStateWithParticipants { currentList ->
            currentList + participantDetails
        }
    }

    fun removeParticipant(participant: Participant) {
        val participantId = ParticipantDetails.Id.Remote(participant.id)
        updateCallStateWithParticipants { currentList ->
            currentList.filterNot { it.id == participantId }
        }
    }

    fun updateRemoteParticipant(participant: Participant) {
        val participantDetails = ParticipantDetails.from(participant)
        updateCallStateWithParticipants { currentList ->
            currentList.map {
                if (it.id == ParticipantDetails.Id.Remote(participant.id)) {
                    participantDetails.copy(videoTrack = participant.media?.camera?.track)
                } else {
                    it
                }
            }
        }
    }

    fun updateLocalParticipant(participant: Participant) {
        val participantDetails = ParticipantDetails.from(participant)
        participantsState.update { state ->
            state.copy(
                currentParticipant = participantDetails.copy(
                    videoTrack = participant.media?.camera?.track
                )
            )
        }
    }

    fun updateLocalParticipantSettings(inputSettings: InputSettings) {
        participantsState.update { state ->
            state.copy(
                currentParticipant = state.currentParticipant.copy(
                    camEnabled = inputSettings.camera.isEnabled,
                    micEnabled = inputSettings.microphone.isEnabled
                )
            )
        }
    }

    private fun updateCallStateWithParticipants(update: (List<ParticipantDetails>) -> List<ParticipantDetails>) {
        participantsState.update { state ->
            state.copy(visibleParticipants = update(state.visibleParticipants))
        }
    }

    fun toggleMic() {
        settingsState.update { it.copy(isMicOn = !it.isMicOn) }
    }

    fun toggleCam() {
        settingsState.update { it.copy(isCamOn = !it.isCamOn) }
    }

    fun toggleIsHostLeaving() {
        settingsState.update { it.copy(isHostLeaving = !it.isHostLeaving) }
    }

    fun endCall(id: String) {
        viewModelScope.launch {
            endCallState.value = EndCallState.Initial.Loading
            if (endMeetup(id) != null) {
                toggleIsHostLeaving()
                endCallState.value = EndCallState.Success
            } else {
                endCallState.value = EndCallState.Initial.Error
            }
        }
    }

    fun reset() {
        endCallState.value = EndCallState.Initial.Idle
    }

    enum class SubscriptionConnectionState {
        CONNECTED,
        DISCONNECTED
    }
}
