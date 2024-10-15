package com.growthday.models

import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import aws.smithy.kotlin.runtime.time.Instant
import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.api.graphql.model.ModelQuery
import com.amplifyframework.core.model.LoadedModelReference
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.EventRSVP
import com.amplifyframework.datastore.generated.model.Meetup
import com.amplifyframework.datastore.generated.model.MeetupLiveState
import com.amplifyframework.datastore.generated.model.SocialProof
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.models.state.MeetupAction
import com.growthday.models.state.MeetupActionState
import com.growthday.models.state.MeetupDetailsState
import com.growthday.models.state.RSVPState
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.requests.createMeetupSocialProof
import com.growthday.services.api.requests.getEventRSVP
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
    private val userResponse = MutableStateFlow<Response<UserProfile?>>(Response.Loading)
    private val hostResponse = MutableStateFlow<UserProfile?>(null)
    private val rsvpState = MutableStateFlow(RSVPState())
    val meetupActionState = MutableStateFlow<MeetupActionState>(MeetupActionState.Idle)
    var profile: UserProfile? = null
    private var meetupSocialProof: SocialProof? = null
    private val liveState = MutableStateFlow<MeetupLiveState?>(null)
    private var subscriptionJob: Job? = null

    val state: StateFlow<MeetupDetailsState> =
        combine(
            meetupDetailsState,
            userResponse,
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
                            meetupRSVPCount = rsvpsEvent.meetupRSVPCount,
                            hasRSVP = rsvpsEvent.hasRSVP,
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
        subscriptionJob?.cancel()

        subscriptionJob = viewModelScope.launch {
            GrowthDayAPI.subscribe(meetupSubscription(slugId))
                ?.catch {
                    Log.e(DailyCallViewModel::class.java.name, it.message.orEmpty())
                }
                ?.collect { meetup ->
                    liveState.value = meetup.data.liveState
                }
        }
    }

    private suspend fun MeetupDetailsViewModel.loadData(slugId: String) {
        getMeetup(slugId)?.let { response ->
            meetupDetailsState.update { response }
            listUserProfile(response.getProfileId().orEmpty())?.let {
                hostResponse.value = it.items.firstOrNull()
            }
            loadRsvpsEvents(slugId)
            getUserProfileUseCase.invoke().collect {
                userResponse.value = it
            }
        }
    }

    private suspend fun loadRsvpsEvents(slugId: String?) {
        slugId?.let {
            getMeetRsvps(slugId)?.let {
                updateSocialAndRSVP(it)
            } ?: run {
                createMeetupSocialProof(slugId)?.let {
                    updateSocialAndRSVP(it)
                }
            }
            rsvpState.update {
                it.copy(
                    hasRSVP = getEventRSVP(slugId)?.let {
                        true
                    } ?: run {
                        false
                    }
                )
            }
        }
    }

    private fun updateSocialAndRSVP(social: SocialProof) {
        meetupSocialProof = social
        rsvpState.update { it.copy(meetupRSVPCount = social.rsvpCount) }
    }

    private suspend fun getMeetRsvps(id: String): SocialProof? =
        GrowthDayAPI.query(ModelQuery[SocialProof::class.java, id])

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
            meetupSocialProof?.let { socialProof ->
                meetupActionState.value = MeetupActionState.Loading

                (ModelMutation.create(eventRSVP(slugId, socialProof)) as AppSyncGraphQLRequest)
                    .newBuilder()
                    .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                    .build<EventRSVP>()
                    .also { GrowthDayAPI.mutate(it) }

                rsvpState.update {
                    it.copy(
                        hasRSVP = true,
                        meetupRSVPCount = it.meetupRSVPCount.plus(RSVP_COUNT),
                    )
                }

                meetupActionState.value = MeetupActionState.Idle
            } ?: run {
                meetupActionState.value = MeetupActionState.Error
            }
        }
    }

    fun onCancelRSVP(slugId: String) {
        viewModelScope.launch {
            meetupSocialProof?.let { socialProof ->
                meetupActionState.value = MeetupActionState.Loading

                (ModelMutation.delete(eventRSVP(slugId, socialProof)) as AppSyncGraphQLRequest)
                    .newBuilder()
                    .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                    .build<EventRSVP>()
                    .also { GrowthDayAPI.mutate(it) }

                rsvpState.update {
                    it.copy(
                        hasRSVP = false,
                        meetupRSVPCount = it.meetupRSVPCount.minus(RSVP_COUNT),
                    )
                }

                meetupActionState.value = MeetupActionState.Idle
            } ?: run {
                meetupActionState.value = MeetupActionState.Error
            }
        }
    }

    private suspend fun eventRSVP(slugId: String, socialProof: SocialProof): EventRSVP =
        EventRSVP.builder()
            .parentId(slugId)
            .owner(AuthSessionModel.getUser().userId)
            .userProfile(profile)
            .socialProof(socialProof)
            .createdAt(Temporal.DateTime(Instant.now().toString()))
            .build()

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

    override fun onCleared() {
        super.onCleared()
        subscriptionJob?.cancel()
    }

    companion object {
        private const val RSVP_COUNT = 1
    }
}
