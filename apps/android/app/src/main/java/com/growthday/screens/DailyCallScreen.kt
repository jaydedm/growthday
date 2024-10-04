package com.growthday.screens

import android.Manifest
import android.content.Context
import android.util.Log
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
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
import co.daily.settings.subscription.Unsubscribed
import co.daily.settings.subscription.VideoReceiveSettingsUpdate
import co.daily.settings.subscription.VideoSubscriptionSettingsUpdate
import co.daily.settings.subscription.base
import com.google.accompanist.permissions.ExperimentalPermissionsApi
import com.google.accompanist.permissions.rememberMultiplePermissionsState
import com.growthday.R
import com.growthday.models.DailyCallViewModel
import com.growthday.models.state.DailyCallState
import com.growthday.utils.openAppSettings
import com.growthday.views.DialogButton
import com.growthday.views.DialogComponent
import kotlinx.coroutines.launch

private var callClient: CallClient? = null
private val profileActiveCamera = SubscriptionProfile("activeCamera")
private val profileActiveScreenShare = SubscriptionProfile("activeScreenShare")
private const val TAG: String = "DAILY_CALL"

@Composable
fun DailyCallScreen(
    url: String,
    token: String,
    slugId: String,
    viewModel: DailyCallViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val context = LocalContext.current

    LaunchedEffect(Unit) {
        viewModel.initialize(slugId)
    }

    DisposableEffect(Unit) {
        onDispose {
            callClient?.leave()
            callClient?.release()
        }
    }

    Scaffold(
        topBar = {
            Row(
                horizontalArrangement = Arrangement.Start,
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = (state as? DailyCallState.Data)?.meetup?.title.orEmpty(),
                    modifier = Modifier.padding(16.dp)
                )
            }
        }
    ) { paddingValues ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(top = paddingValues.calculateTopPadding())
        ) {
            when (state) {
                DailyCallState.Initial.Loading -> {
                    Box(
                        modifier = Modifier.fillMaxSize(),
                        contentAlignment = Alignment.Center
                    ) {
                        CircularProgressIndicator()
                    }
                }

                is DailyCallState.Data -> {
                    MeetupCallContent(
                        slugId = slugId,
                        token = token,
                        url = url,
                        displayName = (state as DailyCallState.Data).displayName,
                        openAppSettings = {
                            openAppSettings(context)
                        }
                    )
                }

                DailyCallState.Initial.Error -> {
                    Box(
                        modifier = Modifier.fillMaxSize(),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = stringResource(R.string.something_went_wrong),
                            color = MaterialTheme.colorScheme.error
                        )
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalPermissionsApi::class)
@Composable
private fun MeetupCallContent(
    slugId: String,
    token: String,
    url: String,
    displayName: String,
    openAppSettings: () -> Unit,
) {
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    val permissionsState = rememberMultiplePermissionsState(
        listOf(Manifest.permission.RECORD_AUDIO, Manifest.permission.CAMERA)
    )
    if (permissionsState.allPermissionsGranted) {
        val isCallClientInitialized = remember { mutableStateOf(false) }
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 12.dp)
        ) {
            Column(modifier = Modifier.align(Alignment.Center)) {
                Text(text = "Meetup: $slugId")
                Text(text = "Token: $token")
                Text(text = "URL: $url")
            }
        }

        if (!isCallClientInitialized.value) {
            InitializeCallClient(
                context = context,
                token = token,
                url = url,
                displayName = displayName,
                isCallClientInitialized = isCallClientInitialized
            )
        }
    } else {
        DialogComponent(
            title = "Permissions",
            body = AnnotatedString(
                if (permissionsState.shouldShowRationale) {
                    "The Camera and/or Audio permissions are denied. The Meetup cannot function without them."
                } else {
                    "The Camera and Audio permissions are important. Please grant all of them for the Meetup to function properly"
                }
            ),
            onDismissRequest = {},
            isCancelable = false,
            dialogButton = DialogButton(
                text = if (permissionsState.shouldShowRationale) {
                    "Open Settings"
                } else {
                    "Grant Permissions"
                },
                onClick = {
                    if (permissionsState.shouldShowRationale) {
                        openAppSettings()
                    } else {
                        scope.launch {
                            permissionsState.launchMultiplePermissionRequest()
                        }
                    }
                }
            )
        )
    }
}

@Composable
private fun InitializeCallClient(
    context: Context,
    token: String,
    url: String,
    displayName: String,
    isCallClientInitialized: MutableState<Boolean>,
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
                }

                override fun onInputsUpdated(inputSettings: InputSettings) {
                    Log.i(TAG, "onInputsUpdated($inputSettings)")
                }

                override fun onParticipantLeft(
                    participant: Participant,
                    reason: ParticipantLeftReason,
                ) {
                    Log.i(TAG, "onParticipantLeft($participant, $reason)")
                }

                override fun onParticipantJoined(participant: Participant) {
                    Log.i(TAG, "onParticipantJoined($participant)")
                }

                override fun onParticipantUpdated(participant: Participant) {
                    Log.i(TAG, "onParticipantUpdated($participant)")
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
    displayName: String,
    context: Context,
    isCallClientInitialized: MutableState<Boolean>,
    listener: CallClientListener,
): CallClient = CallClient(context).apply {

    addListener(listener)
    setupParticipantSubscriptionProfiles(this)
    setInputsEnabled(camera = true, microphone = true)
    setUserName(displayName)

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
