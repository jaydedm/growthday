package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.api.graphql.model.ModelQuery
import com.amplifyframework.datastore.generated.model.SocialProof
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.models.MeetupDetailsViewModel.MeetupAction.JOIN
import com.growthday.models.MeetupDetailsViewModel.MeetupAction.START
import com.growthday.models.state.JoinOrStartMeetupState
import com.growthday.models.state.MeetupDetailsState
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.requests.getMeetup
import com.growthday.services.api.requests.joinMeetup
import com.growthday.services.api.requests.listUserProfile
import com.growthday.services.api.requests.startMeetup
import com.growthday.services.api.response.Response
import com.growthday.utils.Formatters.formatMeetupTime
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
class MeetupDetailsViewModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase,
) : ViewModel() {

    private val meetupDetailsState = MutableStateFlow<Meetup?>(null)
    private val userResponse = MutableStateFlow<Response<UserProfile?>>(Response.Loading)
    private val hostResponse = MutableStateFlow<UserProfile?>(null)
    private val rsvpsState = MutableStateFlow<Int?>(0)
    val joinOrStartMeetup =
        MutableStateFlow<JoinOrStartMeetupState>(JoinOrStartMeetupState.Initial.Idle)

    val state: StateFlow<MeetupDetailsState> =
        combine(
            meetupDetailsState,
            userResponse,
            hostResponse,
            rsvpsState
        ) { meetupEvent, currentUserEvent, hostEvent, rsvpsEvent ->
            when (currentUserEvent) {
                is Response.Success -> MeetupDetailsState.Data(
                    meetupTitle = meetupEvent?.title,
                    meetupDescription = meetupEvent?.description.orEmpty(),
                    meetupTime = formatMeetupTime(
                        startTime = meetupEvent?.startTime,
                        durationMinutes = meetupEvent?.duration
                    ),
                    meetupCover = meetupEvent?.images?.firstOrNull(),
                    meetupRsvpCount = rsvpsEvent ?: 0,
                    meetupShareUrl = meetupEvent?.getShareUrl(),
                    hasStarted = meetupEvent?.hasStarted() == true,
                    isHost = meetupEvent?.authorPublicProfileId == currentUserEvent.data?.publicProfileId,
                    hostName = hostEvent?.displayName.orEmpty(),
                    hostAvatar = hostEvent?.profileImage?.s3Key.orEmpty()
                )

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
            getMeetup(slugId)?.let { response ->
                meetupDetailsState.update { response }
                rsvpsState.update {
                    getRsvps(response.slugId)
                }
                listUserProfile(response.authorPublicProfileId)?.let {
                    hostResponse.value = it.items.firstOrNull()
                }
                getUserProfileUseCase.invoke().collect {
                    userResponse.value = it
                }
            }
        }
    }

    private suspend fun getRsvps(id: String): Int? =
        GrowthDayAPI.query(ModelQuery[SocialProof::class.java, id])?.rsvpCount

    fun initMeetup(meetupAction: MeetupAction, slugId: String) {
        when (meetupAction) {
            JOIN -> onJoinMeetup(slugId)
            START -> onStartMeetup(slugId)
        }
    }

    private fun onStartMeetup(slugId: String) {
        viewModelScope.launch {
            joinOrStartMeetup.value = JoinOrStartMeetupState.Initial.Loading
            startMeetup(slugId)?.let {
                joinOrStartMeetup.value = JoinOrStartMeetupState.Data(
                    token = it.token,
                    url = it.url
                )
            } ?: kotlin.run {
                joinOrStartMeetup.value = JoinOrStartMeetupState.Initial.Error
            }
        }
    }

    private fun onJoinMeetup(slugId: String) {
        viewModelScope.launch {
            joinOrStartMeetup.value = JoinOrStartMeetupState.Initial.Loading
            joinMeetup(slugId)?.let {
                joinOrStartMeetup.value = JoinOrStartMeetupState.Data(
                    token = it.token,
                    url = meetupDetailsState.value?.getLiveRoomUrl()
                )
            } ?: run {
                joinOrStartMeetup.value = JoinOrStartMeetupState.Initial.Error
            }
        }
    }

    fun reset() {
        joinOrStartMeetup.value = JoinOrStartMeetupState.Initial.Idle
    }

    enum class MeetupAction {
        JOIN,
        START
    }
}
