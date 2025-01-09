package com.growthday.services

import android.content.Context
import android.util.Log
import androidx.compose.runtime.Composable
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.remember
import co.daily.CallClient
import co.daily.CallClientListener
import co.daily.model.AvailableDevices
import co.daily.model.CallState
import co.daily.model.MeetingToken
import co.daily.model.Participant
import co.daily.model.ParticipantCounts
import co.daily.model.ParticipantLeftReason
import co.daily.settings.BitRate
import co.daily.settings.CameraPublishingSettingsUpdate
import co.daily.settings.ClientSettingsUpdate
import co.daily.settings.FrameRate
import co.daily.settings.InputSettings
import co.daily.settings.PublishingSettingsUpdate
import co.daily.settings.Scale
import co.daily.settings.VideoEncodingSettingsUpdate
import co.daily.settings.VideoEncodingsSettingsUpdate
import co.daily.settings.VideoMaxQualityUpdate
import co.daily.settings.VideoSendSettingsUpdate
import co.daily.settings.subscription.Subscribed
import co.daily.settings.subscription.SubscriptionProfile
import co.daily.settings.subscription.SubscriptionProfileSettingsUpdate
import co.daily.settings.subscription.SubscriptionSettingsUpdate
import co.daily.settings.subscription.Unsubscribed
import co.daily.settings.subscription.VideoReceiveSettingsUpdate
import co.daily.settings.subscription.VideoSubscriptionSettingsUpdate
import co.daily.settings.subscription.base
import com.growthday.R
import com.growthday.models.ParticipantDetails
import com.growthday.models.state.ParticipantsState

private val profileActiveCamera = SubscriptionProfile("activeCamera")
private val profileActiveScreenShare = SubscriptionProfile("activeScreenShare")
private const val TAG: String = "DAILY_CALL"

var callClient: CallClient? = null

@Composable
fun InitializeCallClient(
    context: Context,
    token: String,
    url: String,
    displayName: String?,
    isCallClientInitialized: MutableState<Boolean>,
    addParticipant: (Participant) -> Unit,
    removeParticipant: (Participant) -> Unit,
    updateRemoteParticipant: (Participant) -> Unit,
    updateLocalParticipant: (Participant) -> Unit,
    updateLocalParticipantSettings: (InputSettings) -> Unit,
    closeCall: () -> Unit,
) {
    callClient = remember {
        joinClient(
            token = token,
            url = url,
            displayName = displayName,
            context = context,
            isCallClientInitialized = isCallClientInitialized,
            listener = object : CallClientListener {

                override fun onCallStateUpdated(state: CallState) {
                    Log.i(TAG, "onCallStateUpdated($state)")
                    if (state == CallState.left) {
                        closeCall()
                    }
                }

                override fun onInputsUpdated(inputSettings: InputSettings) {
                    updateLocalParticipantSettings(inputSettings)
                }

                override fun onParticipantLeft(
                    participant: Participant,
                    reason: ParticipantLeftReason,
                ) {
                    Log.i(TAG, "onParticipantLeft($participant, $reason)")
                    removeParticipant(participant)
                }

                override fun onParticipantJoined(participant: Participant) {
                    Log.i(TAG, "onParticipantJoined($participant)")
                    addParticipant(participant)
                }

                override fun onParticipantUpdated(participant: Participant) {
                    Log.i(TAG, "onParticipantUpdated($participant)")
                    if (participant.info.isLocal) {
                        updateLocalParticipant(participant)
                    } else {
                        updateRemoteParticipant(participant)
                    }
                }

                override fun onActiveSpeakerChanged(activeSpeaker: Participant?) {
                    Log.i(TAG, "onActiveSpeakerChanged($activeSpeaker)")
                }

                override fun onError(message: String) {
                    Log.i(TAG, "onError($message)")
                }

                override fun onAvailableDevicesUpdated(availableDevices: AvailableDevices) {
                    Log.i(TAG, "onAvailableDevicesUpdated($availableDevices)")
                }

                override fun onParticipantCountsUpdated(newParticipantCounts: ParticipantCounts) {
                    Log.i(TAG, "onParticipantCountsUpdated($newParticipantCounts)")
                }
            }
        )
    }
}

private fun joinClient(
    token: String,
    url: String,
    displayName: String?,
    context: Context,
    isCallClientInitialized: MutableState<Boolean>,
    listener: CallClientListener,
): CallClient = CallClient(context).apply {

    addListener(listener)
    setupParticipantSubscriptionProfiles(this)
    setInputsEnabled(camera = true, microphone = false)
    setUserName(displayName.takeIf { !it.isNullOrEmpty() } ?: context.getString(R.string.guest))

    join(
        url = url,
        meetingToken = MeetingToken(token),
        clientSettings = createClientSettings()
    ) {
        it.error?.apply {
            Log.e(TAG, "Got error while joining call: $msg")
        }
        it.success?.apply {
            Log.i(TAG, "Successfully joined call")
            isCallClientInitialized.value = true
        }
    }
}

private fun createClientSettings(): ClientSettingsUpdate {
    return ClientSettingsUpdate(
        publishingSettings = PublishingSettingsUpdate(
            camera = CameraPublishingSettingsUpdate(
                sendSettings = VideoSendSettingsUpdate(
                    encodings = VideoEncodingsSettingsUpdate(
                        settings = mapOf(
                            VideoMaxQualityUpdate.low to
                                VideoEncodingSettingsUpdate(
                                    maxBitrate = BitRate(80000),
                                    maxFramerate = FrameRate(10),
                                    scaleResolutionDownBy = Scale(4F)
                                ),
                            VideoMaxQualityUpdate.medium to
                                VideoEncodingSettingsUpdate(
                                    maxBitrate = BitRate(680000),
                                    maxFramerate = FrameRate(30),
                                    scaleResolutionDownBy = Scale(1F)
                                )
                        )
                    )
                )
            )
        )
    )
}

private fun setupParticipantSubscriptionProfiles(callClient: CallClient) {
    callClient.updateSubscriptionProfiles(
        mapOf(
            profileActiveCamera to
                SubscriptionProfileSettingsUpdate(
                    camera = VideoSubscriptionSettingsUpdate(
                        subscriptionState = Subscribed(),
                        receiveSettings = VideoReceiveSettingsUpdate(
                            maxQuality = VideoMaxQualityUpdate.high
                        )
                    ),
                    screenVideo = VideoSubscriptionSettingsUpdate(
                        subscriptionState = Unsubscribed()
                    )
                ),
            profileActiveScreenShare to
                SubscriptionProfileSettingsUpdate(
                    camera = VideoSubscriptionSettingsUpdate(
                        subscriptionState = Unsubscribed()
                    ),
                    screenVideo = VideoSubscriptionSettingsUpdate(
                        subscriptionState = Subscribed(),
                        receiveSettings = VideoReceiveSettingsUpdate(
                            maxQuality = VideoMaxQualityUpdate.high
                        )
                    )
                ),
            SubscriptionProfile.base to
                SubscriptionProfileSettingsUpdate(
                    camera = VideoSubscriptionSettingsUpdate(
                        subscriptionState = Unsubscribed()
                    ),
                    screenVideo = VideoSubscriptionSettingsUpdate(
                        subscriptionState = Unsubscribed()
                    )
                )
        )
    )
}

fun updateRemoteVideoSubscriptions(
    callClient: CallClient,
    participantsState: ParticipantsState,
) {
    val remoteParticipants = participantsState.visibleParticipants.filter {
        it.id is ParticipantDetails.Id.Remote
    }

    if (remoteParticipants.isEmpty()) return
    val subscriptions = remoteParticipants.associate { participant ->
        val participantId = participant.id as ParticipantDetails.Id.Remote
        val profile = if (participant.isSharingEnabled) {
            profileActiveScreenShare
        } else {
            profileActiveCamera
        }

        participantId.uuid to SubscriptionSettingsUpdate(profile = profile)
    }

    callClient.updateSubscriptions(
        forParticipants = subscriptions,
        forParticipantsWithProfiles = mapOf(
            profileActiveCamera to SubscriptionSettingsUpdate(
                profile = SubscriptionProfile.base
            ),
            profileActiveScreenShare to SubscriptionSettingsUpdate(
                profile = SubscriptionProfile.base
            )
        )
    )
}
