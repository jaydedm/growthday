package com.growthday.screens

import android.Manifest
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import co.daily.model.Participant
import co.daily.settings.InputSettings
import com.google.accompanist.permissions.ExperimentalPermissionsApi
import com.google.accompanist.permissions.rememberMultiplePermissionsState
import com.growthday.R
import com.growthday.models.DailyCallViewModel
import com.growthday.models.state.DailyCallState
import com.growthday.models.state.OnCallState
import com.growthday.navigation.LocalAuthNavController
import com.growthday.services.InitializeCallClient
import com.growthday.services.callClient
import com.growthday.services.updateRemoteVideoSubscriptions
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.openAppSettings
import com.growthday.views.DialogButton
import com.growthday.views.DialogComponent
import com.growthday.views.daily.DailyBottomControls
import com.growthday.views.daily.ParticipantList
import kotlinx.coroutines.launch

@Composable
fun DailyCallScreen(
    url: String,
    token: String,
    slugId: String,
    viewModel: DailyCallViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val context = LocalContext.current
    val authNavController = LocalAuthNavController.current

    LaunchedEffect(Unit) {
        viewModel.initialize(slugId)
    }

    BackHandler(enabled = true) {
        // no-op - block physical back button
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
                    style = typography(textVariant = TextVariant.Heading5),
                    modifier = Modifier.padding(16.dp)
                )
            }
        },
        bottomBar = {
            (state as? DailyCallState.Data)?.let {
                DailyBottomControls(
                    micEnabled = it.onCallState.currentParticipant.micEnabled,
                    camEnabled = it.onCallState.currentParticipant.camEnabled,
                    toggleMic = viewModel::toggleMic,
                    toggleCam = viewModel::toggleCam
                )
            }
        }
    ) { paddingValues ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(
                    top = paddingValues.calculateTopPadding(),
                    bottom = paddingValues.calculateBottomPadding()
                )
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
                    val data = state as DailyCallState.Data
                    val callState = data.onCallState

                    LaunchedEffect(data.onCallState.visibleParticipants) {
                        callClient?.let {
                            updateRemoteVideoSubscriptions(it, callState)
                        }
                    }

                    LaunchedEffect(data.isCamOn) {
                        callClient?.setInputsEnabled(camera = data.isCamOn)
                    }

                    LaunchedEffect(data.isMicOn) {
                        callClient?.setInputsEnabled(microphone = data.isMicOn)
                    }

                    DailyCallContent(
                        token = token,
                        url = url,
                        displayName = data.displayName,
                        openAppSettings = {
                            openAppSettings(context)
                        },
                        callState = data.onCallState,
                        addParticipant = viewModel::addParticipant,
                        removeParticipant = viewModel::removeParticipant,
                        updateRemoteParticipant = viewModel::updateRemoteParticipant,
                        updateLocalParticipant = viewModel::updateLocalParticipant,
                        updateLocalParticipantSettings = viewModel::updateLocalParticipantSettings,
                        leaveCall = {
                            authNavController.navigateUp()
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
private fun DailyCallContent(
    token: String,
    url: String,
    displayName: String,
    openAppSettings: () -> Unit,
    callState: OnCallState,
    addParticipant: (Participant) -> Unit,
    removeParticipant: (Participant) -> Unit,
    updateRemoteParticipant: (Participant) -> Unit,
    updateLocalParticipant: (Participant) -> Unit,
    updateLocalParticipantSettings: (InputSettings) -> Unit,
    leaveCall: () -> Unit,
) {
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    val permissionsState = rememberMultiplePermissionsState(
        listOf(Manifest.permission.RECORD_AUDIO, Manifest.permission.CAMERA)
    )
    if (permissionsState.allPermissionsGranted) {
        val isCallClientInitialized = remember { mutableStateOf(false) }
        val allParticipants = callState.allParticipants
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.surfaceContainerLow)
                .then(
                    if (allParticipants.size > 2) {
                        Modifier.padding(horizontal = 12.dp, vertical = 8.dp)
                    } else {
                        Modifier.padding(top = 8.dp)
                    }
                )
        ) {
            Column {
                DailyTopControls(
                    modifier = Modifier.then(
                        if (allParticipants.size > 2) {
                            Modifier
                        } else {
                            Modifier.padding(start = 12.dp)
                        }
                    ),
                    leaveCall = leaveCall
                )

                Spacer(modifier = Modifier.height(12.dp))

                ParticipantList(allParticipants = allParticipants)
            }
        }

        if (!isCallClientInitialized.value) {
            InitializeCallClient(
                context = context,
                token = token,
                url = url,
                displayName = displayName,
                isCallClientInitialized = isCallClientInitialized,
                addParticipant = addParticipant,
                removeParticipant = removeParticipant,
                updateRemoteParticipant = updateRemoteParticipant,
                updateLocalParticipant = updateLocalParticipant,
                updateLocalParticipantSettings = updateLocalParticipantSettings,
            )
        }
    } else {
        DialogComponent(
            title = "Permissions",
            body = AnnotatedString(
                if (permissionsState.shouldShowRationale) {
                    stringResource(R.string.daily_permission_rationale_title)
                } else {
                    stringResource(R.string.daily_permission_title)
                }
            ),
            onDismissRequest = {},
            isCancelable = false,
            dialogButton = DialogButton(
                text = if (permissionsState.shouldShowRationale) {
                    stringResource(R.string.open_settings)
                } else {
                    stringResource(R.string.grant_permissions)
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
private fun DailyTopControls(modifier: Modifier, leaveCall: () -> Unit) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = modifier.fillMaxWidth()
    ) {
        Image(
            painter = painterResource(id = R.drawable.ic_leave_call),
            contentDescription = "leave call button",
            modifier = Modifier
                .size(40.dp)
                .clickable { leaveCall() }
        )
    }
}
