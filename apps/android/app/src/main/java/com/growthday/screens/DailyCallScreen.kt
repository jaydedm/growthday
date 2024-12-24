package com.growthday.screens

import android.Manifest
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ExitToApp
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import co.daily.model.Participant
import co.daily.model.RemoteInputsEnabledUpdate
import co.daily.model.RemoteParticipantUpdate
import co.daily.settings.InputSettings
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.NoteParentType
import com.google.accompanist.permissions.ExperimentalPermissionsApi
import com.google.accompanist.permissions.rememberMultiplePermissionsState
import com.growthday.R
import com.growthday.models.DailyCallViewModel
import com.growthday.models.ParticipantDetails
import com.growthday.models.ParticipantDetails.Id
import com.growthday.models.SnackbarManager
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.models.state.DailyCallState
import com.growthday.models.state.EndCallState
import com.growthday.models.state.MediaPlayerUIState
import com.growthday.models.state.ParticipantsState
import com.growthday.navigation.LocalAuthNavController
import com.growthday.services.InitializeCallClient
import com.growthday.services.callClient
import com.growthday.services.updateRemoteVideoSubscriptions
import com.growthday.styles.Error400
import com.growthday.styles.Neutral50
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.KeepScreenIdle
import com.growthday.utils.KeepScreenOn
import com.growthday.utils.LockInPortraitMode
import com.growthday.utils.remainingFormatTime
import com.growthday.views.DialogButton
import com.growthday.views.DialogComponent
import com.growthday.views.MediaNote
import com.growthday.views.chat.ChatListView
import com.growthday.views.daily.DailyBottomControls
import com.growthday.views.daily.DailyParticipantList
import com.growthday.views.daily.DailyParticipantsIcon
import com.growthday.views.daily.DailyParticipantsSheet
import com.growthday.views.daily.DailyPermissionDialog
import com.growthday.views.meetup.MeetupOptionsSheet
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DailyCallScreen(
    url: String,
    token: String,
    id: String,
    viewModel: DailyCallViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val endCallState by viewModel.endCallState.collectAsState()
    val authNavController = LocalAuthNavController.current
    var showParticipants by remember { mutableStateOf<List<ParticipantDetails>?>(null) }
    var showMoreOptions by remember { mutableStateOf(false) }
    var showNotes by remember { mutableStateOf(false) }
    var showChat by remember { mutableStateOf(false) }
    val participantsSheetState = rememberModalBottomSheetState()
    val moreOptionsSheetState = rememberModalBottomSheetState()
    val notesSheetState = rememberModalBottomSheetState()
    val chatSheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    val scope = rememberCoroutineScope()
    var hasNavigatedUp by remember { mutableStateOf(false) }
    var setToIdle by remember { mutableStateOf(false) }
    val playerModel = rememberPlayerViewModel()

    if (setToIdle) {
        KeepScreenIdle()
    }

    DisposableEffect(Unit) {
        playerModel.stop()
        MediaPlayerUIState.reset()

        onDispose {
            setToIdle = true
        }
    }

    KeepScreenOn()

    LockInPortraitMode()

    fun checkNavigateUp() {
        if (!hasNavigatedUp) {
            hasNavigatedUp = true
            authNavController.navigateUp()
        }
    }

    LaunchedEffect(Unit) {
        viewModel.initialize(id)
    }

    BackHandler(enabled = true) {
        // no-op - block physical back button
    }

    DisposableEffect(Unit) {
        onDispose {
            callClient?.leave()
            callClient = null
        }
    }

    Scaffold(
        topBar = {
            (state as? DailyCallState.Data)?.let {
                Row(
                    horizontalArrangement = Arrangement.Start,
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = it.meetup?.title.orEmpty(),
                        style = typography(textVariant = TextVariant.Heading5),
                        modifier = Modifier.padding(16.dp)
                    )

                    Spacer(modifier = Modifier.weight(1f))

                    Box(
                        modifier = Modifier
                            .padding(horizontal = 16.dp, vertical = 8.dp)
                            .size(40.dp)
                            .clip(RoundedCornerShape(8.dp))
                            .background(Error400)
                            .clickable(
                                onClick = {
                                    if (it.isHost) {
                                        viewModel.toggleIsHostLeaving()
                                    } else {
                                        checkNavigateUp()
                                    }
                                }
                            ),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ExitToApp,
                            contentDescription = "exit button",
                            modifier = Modifier.size(24.dp),
                            tint = Neutral50
                        )
                    }
                }
            }
        },
        bottomBar = {
            (state as? DailyCallState.Data)?.let {
                DailyBottomControls(
                    micEnabled = it.participantsState.currentParticipant.micEnabled,
                    camEnabled = it.participantsState.currentParticipant.camEnabled,
                    shouldShowMoreOptions = true,
                    shouldShowNotes = true,
                    shouldShowChat = true,
                    toggleMic = viewModel::toggleMic,
                    toggleCam = viewModel::toggleCam,
                    showMoreOptions = {
                        showMoreOptions = true
                    },
                    showNotes = {
                        showNotes = true
                    },
                    showChat = {
                        showChat = true
                    }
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
                    val callState = data.participantsState

                    var previousCamState by remember { mutableStateOf(data.settingsState.isCamOn) }
                    var previousMicState by remember { mutableStateOf(data.settingsState.isMicOn) }

                    LaunchedEffect(data.participantsState.visibleParticipants) {
                        callClient?.let {
                            updateRemoteVideoSubscriptions(it, callState)
                        }
                    }

                    if (previousCamState != data.settingsState.isCamOn) {
                        callClient?.setInputsEnabled(camera = data.settingsState.isCamOn)
                        previousCamState = data.settingsState.isCamOn
                    }

                    if (previousMicState != data.settingsState.isMicOn) {
                        callClient?.setInputsEnabled(microphone = data.settingsState.isMicOn)
                        previousMicState = data.settingsState.isMicOn
                    }

                    DailyCallContent(
                        token = token,
                        url = url,
                        displayName = data.displayName,
                        callState = data.participantsState,
                        startTime = data.meetup?.startTime,
                        duration = data.meetup?.duration,
                        addParticipant = viewModel::addParticipant,
                        removeParticipant = viewModel::removeParticipant,
                        updateRemoteParticipant = viewModel::updateRemoteParticipant,
                        updateLocalParticipant = viewModel::updateLocalParticipant,
                        updateLocalParticipantSettings = viewModel::updateLocalParticipantSettings,
                        showParticipants = { showParticipants = it },
                        closeCall = { checkNavigateUp() }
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

    when (endCallState) {
        EndCallState.Success -> {
            viewModel.reset()
            checkNavigateUp()
        }

        EndCallState.Initial.Error -> {
            SnackbarManager.show(stringResource(R.string.something_went_wrong))
        }

        EndCallState.Initial.Loading -> {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
            }
        }

        EndCallState.Initial.Idle -> {
            // no-op
        }
    }

    if ((state as? DailyCallState.Data)?.settingsState?.isHostLeaving == true) {
        DialogComponent(
            title = stringResource(R.string.end_call_title),
            body = AnnotatedString(
                stringResource(R.string.end_call_message)
            ),
            onDismissRequest = {
                viewModel.toggleIsHostLeaving()
            },
            isCancelable = true,
            isFirstButtonOutlined = true,
            firstDialogButton = DialogButton(
                text = stringResource(R.string.leave_quietly),
                onClick = {
                    viewModel.toggleIsHostLeaving()
                    checkNavigateUp()
                }
            ),
            isSecondButtonOutlined = false,
            secondDialogButton = DialogButton(
                text = stringResource(R.string.end_meetup),
                onClick = {
                    viewModel.endCall(id)
                }
            )
        )
    }

    showParticipants?.let {
        ModalBottomSheet(
            containerColor = MaterialTheme.colorScheme.background,
            onDismissRequest = {
                scope.launch {
                    participantsSheetState.hide()
                    showParticipants = null
                }
            },
            sheetState = participantsSheetState
        ) {
            ParticipantsBottomSheet(
                isHost = (state as? DailyCallState.Data)?.isHost == true,
                participants = it,
                onMuteUser = ::muteUser,
                onRemoveUser = ::removeUser
            )
        }
    }

    if (showMoreOptions) {
        ModalBottomSheet(
            containerColor = MaterialTheme.colorScheme.background,
            onDismissRequest = {
                scope.launch {
                    moreOptionsSheetState.hide()
                    showMoreOptions = false
                }
            },
            sheetState = participantsSheetState
        ) {
            val meetup = (state as? DailyCallState.Data)?.meetup
            MoreOptionsBottomSheet(
                title = meetup?.title.orEmpty(),
                shareUrl = meetup?.getShareUrl().orEmpty(),
                agenda = meetup?.agenda.orEmpty(),
                onCancelRSVP = {}
            )
        }
    }

    if (showNotes) {
        ModalBottomSheet(
            containerColor = MaterialTheme.colorScheme.background,
            onDismissRequest = {
                scope.launch {
                    notesSheetState.hide()
                    showNotes = false
                }
            },
            sheetState = notesSheetState
        ) {
            NotesBottomSheet(slugId = id)
        }
    }

    if (showChat) {
        ModalBottomSheet(
            containerColor = MaterialTheme.colorScheme.background,
            onDismissRequest = {
                scope.launch {
                    chatSheetState.hide()
                    showChat = false
                }
            },
            sheetState = chatSheetState
        ) {
            ChatBottomSheet(slugId = id)
        }
    }
}

@Composable
private fun ChatBottomSheet(slugId: String) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxWidth()
    ) {
        ChatListView(slugId)
    }
}

@Composable
private fun NotesBottomSheet(slugId: String) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxWidth()
    ) {
        MediaNote(slugId, NoteParentType.MEETUP, null)
    }
}

@Composable
private fun MoreOptionsBottomSheet(
    title: String,
    shareUrl: String,
    agenda: String,
    onCancelRSVP: () -> Unit,
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxWidth()
    ) {
        MeetupOptionsSheet(
            title = title,
            shareUrl = shareUrl,
            agenda = agenda,
            isFromCall = true,
            hasRSVP = false,
            onCancelRSVP = onCancelRSVP
        )
    }
}

fun removeUser(participant: ParticipantDetails) {
    if (participant.id is Id.Remote) {
        callClient?.ejectRemoteParticipants(listOf(participant.id.uuid))
    }
}

fun muteUser(participant: ParticipantDetails) {
    if (participant.id is Id.Remote) {
        val remoteParticipantUpdate = RemoteParticipantUpdate(
            inputsEnabled = RemoteInputsEnabledUpdate(microphone = false)
        )
        callClient?.updateRemoteParticipants(mapOf(participant.id.uuid to remoteParticipantUpdate))
    }
}

@Composable
private fun ParticipantsBottomSheet(
    isHost: Boolean,
    participants: List<ParticipantDetails>,
    onMuteUser: (ParticipantDetails) -> Unit,
    onRemoveUser: (ParticipantDetails) -> Unit,
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxWidth()
    ) {
        DailyParticipantsSheet(
            isHost = isHost,
            initialParticipants = participants,
            onMuteUser = onMuteUser,
            onRemoveUser = onRemoveUser
        )
    }
}

@OptIn(ExperimentalPermissionsApi::class)
@Composable
private fun DailyCallContent(
    token: String,
    url: String,
    displayName: String?,
    callState: ParticipantsState,
    startTime: Temporal.DateTime?,
    duration: Double?,
    addParticipant: (Participant) -> Unit,
    removeParticipant: (Participant) -> Unit,
    updateRemoteParticipant: (Participant) -> Unit,
    updateLocalParticipant: (Participant) -> Unit,
    updateLocalParticipantSettings: (InputSettings) -> Unit,
    showParticipants: (List<ParticipantDetails>) -> Unit,
    closeCall: () -> Unit,
) {
    val context = LocalContext.current
    val permissionsState = rememberMultiplePermissionsState(
        listOf(Manifest.permission.RECORD_AUDIO, Manifest.permission.CAMERA)
    )
    if (permissionsState.allPermissionsGranted) {
        val isCallClientInitialized = remember { mutableStateOf(false) }
        val allParticipants = callState.allParticipants
        var remainingTime by remember { mutableLongStateOf(0L) }

        LaunchedEffect(Unit) {
            val startTimeDate = startTime?.toDate()?.time ?: 0L
            val durationMillis = (duration ?: 0.0) * 60 * 1000
            remainingTime = startTimeDate + durationMillis.toLong() - System.currentTimeMillis()

            while (remainingTime > 0) {
                delay(1000L)
                remainingTime -= 1000L
            }
        }

        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.surfaceVariant)
                .then(
                    if (allParticipants.size > 2) {
                        Modifier.padding(horizontal = 12.dp, vertical = 8.dp)
                    } else {
                        Modifier.padding(top = 8.dp)
                    }
                )
        ) {
            Column {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 12.dp)
                ) {
                    Box(modifier = Modifier.padding(start = 12.dp)) {
                        DailyParticipantsIcon(
                            participants = allParticipants,
                            openParticipantsList = { showParticipants(allParticipants) }
                        )
                    }

                    Spacer(modifier = Modifier.weight(1f))

                    Text(
                        text = remainingFormatTime(remainingTime),
                        style = typography(textVariant = TextVariant.BodySmall),
                        color = MaterialTheme.colorScheme.tertiary,
                        modifier = Modifier.padding(end = 12.dp)
                    )
                }

                DailyParticipantList(allParticipants = allParticipants)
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
                closeCall = closeCall
            )
        }
    } else {
        DailyPermissionDialog(permissionsState)
    }
}

