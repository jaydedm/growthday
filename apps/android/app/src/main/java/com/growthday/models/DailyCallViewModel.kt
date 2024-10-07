package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import co.daily.model.Participant
import co.daily.settings.InputSettings
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.models.state.OnCallState
import com.growthday.models.state.DailyCallState
import com.growthday.services.api.requests.getMeetup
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
class DailyCallViewModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase,
) : ViewModel() {

    private val meetupDetailsState = MutableStateFlow<Meetup?>(null)
    private val userState = MutableStateFlow<Response<UserProfile?>>(Response.Loading)
    private val onCallState = MutableStateFlow(
        OnCallState(
            currentParticipant = ParticipantDetails.defaultLocal,
            visibleParticipants = emptyList(),
            allParticipants = emptyList()
        )
    )
    private val isCamOn = MutableStateFlow(true)
    private val isMicOn = MutableStateFlow(true)

    val state: StateFlow<DailyCallState> =
        combine(
            meetupDetailsState,
            userState,
            onCallState,
            isMicOn,
            isCamOn
        ) { meetupEvent, userEvent, callEvent, isMicOnEvent, isCamOnEvent ->
            when (userEvent) {
                is Response.Success -> DailyCallState.Data(
                    meetup = meetupEvent,
                    displayName = userEvent.data?.displayName.orEmpty(),
                    onCallState = callEvent.copy(
                        allParticipants = listOf(callEvent.currentParticipant) + callEvent.visibleParticipants
                    ),
                    isMicOn = isMicOnEvent,
                    isCamOn = isCamOnEvent
                )

                Response.Loading -> DailyCallState.Initial.Loading
                is Response.Error -> DailyCallState.Initial.Error
            }
        }.stateIn(
            viewModelScope,
            SharingStarted.Lazily,
            DailyCallState.Initial.Loading
        )

    fun initialize(slugId: String) {
        viewModelScope.launch {
            getUserProfileUseCase.invoke().collect { userResponse ->
                getMeetup(slugId)?.let { entityResponse ->
                    userState.update { userResponse }
                    meetupDetailsState.update { entityResponse }
                }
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
        updateCallStateWithParticipants { currentList ->
            currentList.filter { it.id != ParticipantDetails.Id.Remote(participant.id) }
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
        onCallState.update { state ->
            state.copy(
                currentParticipant = participantDetails.copy(
                    videoTrack = participant.media?.camera?.track
                )
            )
        }
    }

    fun updateLocalParticipantSettings(inputSettings: InputSettings) {
        onCallState.update { state ->
            state.copy(
                currentParticipant = state.currentParticipant.copy(
                    camEnabled = inputSettings.camera.isEnabled,
                    micEnabled = inputSettings.microphone.isEnabled
                )
            )
        }
    }

    private fun updateCallStateWithParticipants(update: (List<ParticipantDetails>) -> List<ParticipantDetails>) {
        onCallState.update { state ->
            state.copy(visibleParticipants = update(state.visibleParticipants))
        }
    }

    fun toggleMic() {
        isMicOn.update { !it }
    }

    fun toggleCam() {
        isCamOn.update { !it }
    }
}
