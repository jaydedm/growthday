package com.growthday.screens

import android.net.Uri
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.amplifyframework.datastore.generated.model.EntityImage
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.R
import com.growthday.models.MeetupDetailsViewModel
import com.growthday.models.MeetupDetailsViewModel.MeetupAction
import com.growthday.models.state.JoinOrStartMeetupState
import com.growthday.models.state.MeetupDetailsState
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.CoverComponent
import com.growthday.views.MediaNote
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
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(MaterialTheme.colorScheme.surfaceContainerLow)
                            .padding(bottom = 48.dp)
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(16.dp),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            ActionButton(
                                icon = painterResource(id = R.drawable.ic_edit_alpha),
                                text = stringResource(R.string.take_notes_label),
                            ) {
                                scope.launch {
                                    showNotes = true
                                    notesSheetState.show()
                                }
                            }

                            val action = when {
                                !data.isHost && !data.hasStarted -> null
                                data.isHost && !data.hasStarted -> MeetupAction.START
                                else -> MeetupAction.JOIN
                            }

                            val rightButtonText = when (action) {
                                MeetupAction.START -> stringResource(R.string.start)
                                MeetupAction.JOIN -> stringResource(R.string.join)
                                null -> stringResource(R.string.test_video)
                            }

                            val isTestVideo = action == null

                            DynamicButton(
                                text = rightButtonText,
                                isOutlined = isTestVideo,
                                onClick = {
                                    action?.let {
                                        viewModel.initMeetup(it, slugId)
                                    }
                                }
                            )
                        }
                    }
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
private fun MeetupDetailsTopBar(
    cover: EntityImage?,
    navigateBack: () -> Unit,
) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .size(200.dp)
    ) {
        CoverComponent(url = cover?.url, isS3Path = false)
        Column(modifier = Modifier.statusBarsPadding()) {
            Row(modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp)) {
                IconButton(
                    onClick = navigateBack,
                ) {
                    Icon(
                        modifier = Modifier.size(30.dp),
                        painter = painterResource(id = R.drawable.ic_arrow_back),
                        tint = Color.Unspecified,
                        contentDescription = "back button"
                    )
                }
            }
        }
    }
}

@Composable
private fun ActionButton(
    icon: Painter,
    text: String,
    onClick: () -> Unit,
) {
    Column(
        modifier = Modifier
            .width(100.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            modifier = Modifier
                .size(48.dp)
                .clip(RoundedCornerShape(12.dp))
                .background(MaterialTheme.colorScheme.surfaceVariant)
                .clickable(onClick = onClick),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                painter = icon,
                contentDescription = null,
                modifier = Modifier.size(28.dp),
                tint = MaterialTheme.colorScheme.tertiary
            )
        }
        Text(
            text = text,
            style = typography(textVariant = TextVariant.Caption),
            color = MaterialTheme.colorScheme.tertiary,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(top = 4.dp)
        )
    }
}

@Composable
private fun DynamicButton(
    text: String,
    isOutlined: Boolean,
    onClick: () -> Unit,
) {
    if (isOutlined) {
        OutlinedButton(
            onClick = onClick,
            modifier = Modifier
                .width(180.dp)
                .padding(vertical = 4.dp)
                .clip(RoundedCornerShape(10.dp)),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary)
        ) {
            Text(
                text = text,
                color = MaterialTheme.colorScheme.primary
            )
        }
    } else {
        Button(
            onClick = onClick,
            modifier = Modifier
                .width(180.dp)
                .padding(vertical = 4.dp)
                .clip(RoundedCornerShape(10.dp)),
            colors = ButtonDefaults.buttonColors(
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary
            )
        ) {
            Text(text = text)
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
