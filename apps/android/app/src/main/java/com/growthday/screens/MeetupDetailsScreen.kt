package com.growthday.screens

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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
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
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.CoverComponent
import com.growthday.views.MediaNote
import com.growthday.views.ProfileImageComponent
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
                    Box(modifier = Modifier.padding(top = contentPadding.calculateTopPadding())) {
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
                                MeetupAction.START -> "Start"
                                MeetupAction.JOIN -> "Join"
                                null -> "Test video"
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
            // todo: navigate to meetup screen - next task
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
private fun MeetupDetailsContent(data: MeetupDetailsState.Data) {
    Column(modifier = Modifier.padding(horizontal = 24.dp, vertical = 16.dp)) {
        MeetupTitleSection(data.meetupTitle)

        MeetupTimeSection(data.meetupTime)

        HorizontalDivider(
            thickness = 1.dp,
            color = MaterialTheme.colorScheme.surfaceVariant,
            modifier = Modifier.padding(vertical = 24.dp)
        )

        HostSection(data.hostAvatar, data.hostName)

        HorizontalDivider(
            thickness = 1.dp,
            color = MaterialTheme.colorScheme.surfaceVariant,
            modifier = Modifier.padding(vertical = 24.dp)
        )

        AgendaSection(data.meetupDescription)
    }
}

@Composable
private fun AgendaSection(meetupDescription: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(
            painter = painterResource(id = R.drawable.ic_agenda),
            contentDescription = "agenda icon",
            modifier = Modifier.size(20.dp)
        )
        Text(
            text = "Agenda",
            style = typography(TextVariant.Heading5),
            color = MaterialTheme.colorScheme.onBackground,
            modifier = Modifier.padding(start = 8.dp)
        )
    }
    Text(
        text = meetupDescription,
        style = typography(TextVariant.Body),
        color = MaterialTheme.colorScheme.onBackground,
        modifier = Modifier.padding(top = 16.dp)
    )
}

@Composable
private fun HostSection(hostAvatar: String, hostName: String) {
    Row(
        modifier = Modifier.fillMaxWidth()
    ) {
        ProfileImageComponent(profilePath = hostAvatar, dimension = 40)
        Column(modifier = Modifier.padding(start = 8.dp)) {
            Text(
                text = "Hosted by",
                style = typography(textVariant = TextVariant.Caption),
                color = MaterialTheme.colorScheme.tertiary,
            )

            Text(
                text = hostName,
                style = typography(textVariant = TextVariant.SubHeading2),
                modifier = Modifier.padding(top = 2.dp)
            )
        }
    }
}

@Composable
private fun MeetupTimeSection(meetupTime: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = meetupTime,
            style = typography(TextVariant.BodySmall),
            color = MaterialTheme.colorScheme.tertiary,
        )
        Icon(
            painter = painterResource(id = R.drawable.ic_calendar),
            contentDescription = "calendar icon",
            modifier = Modifier.size(24.dp)
        )
    }
}

@Composable
private fun MeetupTitleSection(meetupTitle: String) {
    Text(
        text = meetupTitle,
        style = typography(TextVariant.Heading2),
        color = MaterialTheme.colorScheme.onBackground,
        modifier = Modifier
            .fillMaxWidth()
            .padding(bottom = 8.dp)
    )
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
        CoverComponent(cover?.url)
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
