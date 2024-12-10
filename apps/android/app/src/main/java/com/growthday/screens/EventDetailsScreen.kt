package com.growthday.screens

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
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.NoteParentType
import com.growthday.R
import com.growthday.extensions.ActionContext
import com.growthday.models.EventDetailsViewModel
import com.growthday.models.SnackbarManager
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.models.state.EventAction
import com.growthday.models.state.EventDetailsState
import com.growthday.navigation.LocalAuthNavController
import com.growthday.views.LocalPaywallProviderModel
import com.growthday.views.MediaNote
import com.growthday.views.event.EventDetailsBottomBar
import com.growthday.views.event.EventDetailsTopBar
import com.growthday.views.event.EventOptionsSheet
import com.growthday.views.meetup.AttendingSheet
import com.growthday.views.player.HideMiniPlayer
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun EventDetailsScreen(
    id: String,
    viewModel: EventDetailsViewModel = hiltViewModel(),
) {
    val authNavController = LocalAuthNavController.current
    val state by viewModel.state.collectAsState()
    var showNotes by remember { mutableStateOf(false) }
    var showAttending by remember { mutableStateOf(false) }
    var showMeetupOptions by remember { mutableStateOf(false) }
    val paywallProvider = LocalPaywallProviderModel.current
    val notesSheetState = rememberModalBottomSheetState()
    val meetupOptionState = rememberModalBottomSheetState()
    val attendingState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    val scope = rememberCoroutineScope()
    val context = LocalContext.current

    LaunchedEffect(Unit) {
        viewModel.initialize(id)
    }

    HideMiniPlayer()

    when (state) {
        is EventDetailsState.Data -> {
            val data = state as EventDetailsState.Data
            Scaffold(
                modifier = Modifier.navigationBarsPadding(),
                containerColor = MaterialTheme.colorScheme.onPrimary,
                topBar = {
                    EventDetailsTopBar(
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
                        EventDetailsContent(data)
                    }
                },
                bottomBar = {
                    val playerModel = rememberPlayerViewModel()
                    EventDetailsBottomBar(
                        context = context,
                        scope = scope,
                        notesSheetState = notesSheetState,
                        attendingState = attendingState,
                        data = data,
                        onShowNotes = {
                            showNotes = true
                        },
                        onEventAction = { action, event ->
                            when (action) {
                                EventAction.JOIN_ENABLED, EventAction.WATCH -> {
                                    authNavController.popBackStack()
                                    event?.act(
                                        ActionContext(
                                            playerModel = playerModel,
                                            appContext = context,
                                            paywallProvider = paywallProvider
                                        )
                                    )
                                }

                                else -> {}
                            }
                        },
                        onShowAttending = {
                            showAttending = true
                            viewModel.onRSVPMeetup(id)
                        }
                    )
                }
            )
        }

        EventDetailsState.Initial.Error -> SnackbarManager.show(
            stringResource(R.string.something_went_wrong)
        )

        EventDetailsState.Initial.Loading -> {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
            }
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
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.fillMaxWidth()
            ) {
                MediaNote(id, NoteParentType.ENTITY, EntityType.EVENT)
            }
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
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.fillMaxWidth()
            ) {
                EventOptionsSheet(
                    onCancelRSVP = {
                        scope.launch {
                            meetupOptionState.hide()
                            showMeetupOptions = false
                            viewModel.onCancelRSVP(id)
                        }
                    }
                )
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
            val data = state as? EventDetailsState.Data
            data?.let {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    AttendingSheet(
                        title = it.eventTitle.orEmpty(),
                        startTime = it.eventStartTime,
                        duration = it.eventDuration,
                        description = it.eventOverview,
                        shareUrl = it.eventShareUrl,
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
}
