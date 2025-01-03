package com.growthday.screens

import android.net.Uri
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Scaffold
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.hilt.navigation.compose.hiltViewModel
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.NoteParentType
import com.growthday.R
import com.growthday.models.MeetupDetailsViewModel
import com.growthday.models.SnackbarManager
import com.growthday.models.state.MeetupAction
import com.growthday.models.state.MeetupActionState
import com.growthday.models.state.MeetupDetailsState
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.services.analytics.AnalyticsService
import com.growthday.utils.HideMiniPlayer
import com.growthday.views.MediaNote
import com.growthday.views.meetup.AttendingSheet
import com.growthday.views.meetup.CommunityGuidelinesSheet
import com.growthday.views.meetup.MeetupDetailsBottomBar
import com.growthday.views.meetup.MeetupDetailsTopBar
import com.growthday.views.meetup.MeetupOptionsSheet
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MeetupDetailsScreen(
    id: String,
    viewModel: MeetupDetailsViewModel = hiltViewModel(),
) {
    val authNavController = LocalAuthNavController.current
    val state by viewModel.state.collectAsState()
    val meetupState by viewModel.meetupActionState.collectAsState()
    var showNotes by remember { mutableStateOf(false) }
    var showGuidelines by remember { mutableStateOf(false) }
    var showAttending by remember { mutableStateOf(false) }
    var showMeetupOptions by remember { mutableStateOf(false) }
    val notesSheetState = rememberModalBottomSheetState()
    val meetupOptionState = rememberModalBottomSheetState()
    val guidelinesState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    val attendingState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    val scope = rememberCoroutineScope()
    val context = LocalContext.current

    LaunchedEffect(Unit) {
        viewModel.initialize(id)
        AnalyticsService.screen("Meetup")
    }

    DisposableEffect(Unit) {
        onDispose {
            viewModel.reset()
        }
    }

    when (state) {
        is MeetupDetailsState.Data -> {
            val data = state as MeetupDetailsState.Data

            HideMiniPlayer()

            Scaffold(
                modifier = Modifier.navigationBarsPadding(),
                containerColor = MaterialTheme.colorScheme.onPrimary,
                topBar = {
                    MeetupDetailsTopBar(
                        data = data,
                        navigateBack = authNavController::popBackStack,
                        showMeetupOptions = {
                            showMeetupOptions = true
                        }
                    )
                },
                content = { contentPadding ->
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .verticalScroll(rememberScrollState())
                            .padding(
                                top = contentPadding.calculateTopPadding(),
                                bottom = contentPadding.calculateBottomPadding()
                            )
                    ) {
                        MeetupDetailsContent(data)
                    }
                },
                bottomBar = {
                    MeetupDetailsBottomBar(
                        context = context,
                        scope = scope,
                        notesSheetState = notesSheetState,
                        guidelinesSheetState = guidelinesState,
                        attendingState = attendingState,
                        data = data,
                        id = id,
                        onShowNotes = {
                            showNotes = true
                        },
                        onShowGuidelines = {
                            showGuidelines = true
                        },
                        onShowAttending = {
                            showAttending = true
                            viewModel.onMeetupAction(MeetupAction.RSVP, id)
                        },
                        onMeetupAction = viewModel::onMeetupAction,
                        navigateToCameraPreview = {
                            val displayName = viewModel.profile?.displayName
                            authNavController.navigate(
                                route = "${Screen.DailyCameraPreview.route}/$displayName"
                            )
                        }
                    )
                }
            )
        }

        MeetupDetailsState.Initial.Error -> SnackbarManager.show(
            stringResource(R.string.something_went_wrong)
        )

        MeetupDetailsState.Initial.Loading -> {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
            }
        }
    }

    when (meetupState) {
        is MeetupActionState.NavigateToDailyScreen -> {
            val data = meetupState as MeetupActionState.NavigateToDailyScreen
            authNavController.navigate(
                route = "${Screen.DailyCall.route}/${Uri.encode(data.url)}/${Uri.encode(data.token)}/$id"
            )
        }

        MeetupActionState.Error -> {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.BottomCenter
            ) {
                SnackbarManager.show(
                    stringResource(R.string.something_went_wrong)
                )
            }
        }

        MeetupActionState.Loading -> {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
            }
        }

        MeetupActionState.Idle -> {
            // no-op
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
            NotesBottomSheet(id = id)
        }
    }

    if (showMeetupOptions) {
        ModalBottomSheet(
            containerColor = MaterialTheme.colorScheme.background,
            onDismissRequest = {
                scope.launch {
                    meetupOptionState.hide()
                    showMeetupOptions = false
                }
            },
            sheetState = meetupOptionState
        ) {
            val hasRSVP = (state as? MeetupDetailsState.Data)?.rsvpState?.hasRSVP == true
            MeetupOptionsBottomSheet(
                hasRSVP = hasRSVP,
                onCancelRSVP = { viewModel.onCancelRSVP(id) }
            )
        }
    }

    if (showGuidelines) {
        ModalBottomSheet(
            containerColor = MaterialTheme.colorScheme.background,
            onDismissRequest = {
                scope.launch {
                    guidelinesState.hide()
                    showGuidelines = false
                }
            },
            sheetState = guidelinesState
        ) {
            CommunityGuidelinesBottomSheet {
                viewModel.onMeetupAction(MeetupAction.RSVP, id)
                scope.launch {
                    guidelinesState.hide()
                    showGuidelines = false

                    attendingState.show()
                    showAttending = true
                }
            }
        }
    }

    if (showAttending) {
        ModalBottomSheet(
            containerColor = MaterialTheme.colorScheme.background,
            onDismissRequest = {
                scope.launch {
                    attendingState.hide()
                    showAttending = false
                }
            },
            sheetState = attendingState
        ) {
            val data = state as? MeetupDetailsState.Data
            data?.let {
                AttendingMeetupBottomSheet(
                    meetupTitle = data.meetupTitle.orEmpty(),
                    meetupStartTime = data.meetupStartTime,
                    meetupDuration = data.meetupDuration,
                    meetupAgenda = data.meetupAgenda,
                    meetupShareUrl = data.meetupShareUrl,
                    onClose = {
                        scope.launch {
                            attendingState.hide()
                            showAttending = false
                        }
                    }
                )
            }
        }
    }
}

@Composable
private fun AttendingMeetupBottomSheet(
    meetupTitle: String,
    meetupStartTime: Temporal.DateTime?,
    meetupDuration: Double?,
    meetupAgenda: String,
    meetupShareUrl: String?,
    onClose: () -> Unit,
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxWidth()
    ) {
        AttendingSheet(
            title = meetupTitle,
            startTime = meetupStartTime,
            duration = meetupDuration,
            description = meetupAgenda,
            shareUrl = meetupShareUrl,
            onClose = onClose
        )
    }
}

@Composable
private fun CommunityGuidelinesBottomSheet(onRSVP: () -> Unit) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxWidth()
    ) {
        CommunityGuidelinesSheet(
            isFromRsvp = true,
            onRSVP = onRSVP
        )
    }
}

@Composable
private fun NotesBottomSheet(id: String) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxWidth()
    ) {
        MediaNote(id, NoteParentType.MEETUP, null)
    }
}

@Composable
private fun MeetupOptionsBottomSheet(
    hasRSVP: Boolean = false,
    onCancelRSVP: () -> Unit,
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxWidth()
    ) {
        MeetupOptionsSheet(
            hasRSVP = hasRSVP,
            onCancelRSVP = onCancelRSVP
        )
    }
}
