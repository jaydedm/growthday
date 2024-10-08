package com.growthday.screens

import android.net.Uri
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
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
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.models.MeetupDetailsViewModel
import com.growthday.models.state.JoinOrStartMeetupState
import com.growthday.models.state.MeetupDetailsState
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.views.MediaNote
import com.growthday.views.meetup.MeetupDetailsBottomBar
import com.growthday.views.meetup.MeetupDetailsTopBar
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MeetupDetailsScreen(
    slugId: String,
    viewModel: MeetupDetailsViewModel = hiltViewModel(),
) {
    val authNavController = LocalAuthNavController.current
    val state by viewModel.state.collectAsState()
    val meetupState by viewModel.joinOrStartMeetup.collectAsState()
    var showNotes by remember { mutableStateOf(false) }
    val notesSheetState = rememberModalBottomSheetState()
    val scope = rememberCoroutineScope()
    val context = LocalContext.current

    LaunchedEffect(Unit) {
        viewModel.initialize(slugId)
    }

    DisposableEffect(Unit) {
        onDispose {
            viewModel.reset()
        }
    }

    when (state) {
        is MeetupDetailsState.Data -> {
            val data = state as MeetupDetailsState.Data
            Scaffold(
                containerColor = MaterialTheme.colorScheme.onPrimary,
                topBar = {
                    MeetupDetailsTopBar(
                        cover = data.meetupCover,
                        navigateBack = authNavController::popBackStack
                    )
                },
                content = { contentPadding ->
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(top = contentPadding.calculateTopPadding(), bottom = 160.dp)
                            .verticalScroll(rememberScrollState())
                    ) {
                        MeetupDetailsContent(data)
                    }
                },
                bottomBar = {
                    MeetupDetailsBottomBar(
                        state = state,
                        context = context,
                        scope = scope,
                        notesSheetState = notesSheetState,
                        data = data,
                        slugId = slugId,
                        onShowNotes = {
                            showNotes = true
                        },
                        initMeetup = viewModel::initMeetup
                    )
                }
            )
        }

        MeetupDetailsState.Initial.Error -> {
            // todo: show error state
        }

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
        is JoinOrStartMeetupState.Data -> {
            val data = meetupState as JoinOrStartMeetupState.Data
            authNavController.navigate(
                route = "${Screen.DailyCall.route}/${Uri.encode(data.url)}/${Uri.encode(data.token)}/$slugId"
            )
        }

        JoinOrStartMeetupState.Initial.Error -> {
            // todo: show error state
        }

        JoinOrStartMeetupState.Initial.Loading -> {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
            }
        }

        JoinOrStartMeetupState.Initial.Idle -> {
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
            NotesBottomSheet(slugId = slugId)
        }
    }
}

@Composable
private fun NotesBottomSheet(slugId: String) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxWidth()
    ) {
        MediaNote(slugId, EntityType.MEETUP)
    }
}
