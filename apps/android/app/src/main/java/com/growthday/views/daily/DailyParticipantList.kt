package com.growthday.views.daily

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Fullscreen
import androidx.compose.material.icons.filled.FullscreenExit
import androidx.compose.material.icons.filled.MicOff
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import co.daily.model.MediaStreamTrack
import co.daily.view.VideoView
import com.growthday.R
import com.growthday.models.ParticipantDetails
import com.growthday.utils.getScreenHeightByLimit
import com.growthday.utils.getScreenWidthByLimit
import com.growthday.views.InitialsView

@Composable
fun DailyParticipantList(
    allParticipants: List<ParticipantDetails>,
) {
    val sharingParticipant = allParticipants.firstOrNull { it.isSharingEnabled }
    val otherParticipants = allParticipants.filter { !it.isSharingEnabled }

    Box(
        modifier = Modifier.fillMaxSize(),
    ) {
        sharingParticipant?.let {
            ScreenSharingLayout(
                sharingParticipant = it,
                otherParticipants = otherParticipants.take(4)
            )
        } ?: run {
            DefaultParticipantLayout(allParticipants = otherParticipants.take(8))
        }
    }
}

@Composable
fun ScreenSharingLayout(
    sharingParticipant: ParticipantDetails,
    otherParticipants: List<ParticipantDetails>,
) {
    val sharingHeightLimit = if (otherParticipants.size > 2) 2.50 else 2.0
    val participantHeightLimit = if (otherParticipants.size > 2) 4.0 else 3.0
    val isExpanded = remember { mutableStateOf(false) }

    if (isExpanded.value) {
        FullScreenVideoOverlay(
            sharingParticipant = sharingParticipant,
            onMinimize = { isExpanded.value = false }
        )
    } else {
        Column(
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.fillMaxSize()
        ) {
            Box(
                modifier = Modifier
                    .padding(horizontal = 8.dp)
                    .fillMaxWidth()
                    .height(getParticipantItemHeight(sharingHeightLimit))
                    .clip(RoundedCornerShape(16.dp))
            ) {
                ParticipantScreenItem(
                    participant = sharingParticipant,
                    modifier = Modifier.fillMaxSize()
                )
                Box(
                    modifier = Modifier
                        .padding(8.dp)
                        .size(30.dp)
                        .background(Color.Black.copy(alpha = 0.1f), shape = CircleShape)
                        .align(Alignment.TopEnd)
                        .clickable {
                            isExpanded.value = true
                        },
                ) {
                    Icon(
                        imageVector = Icons.Default.Fullscreen,
                        contentDescription = "expand button",
                        tint = Color.White,
                        modifier = Modifier
                            .size(24.dp)
                            .align(Alignment.Center)
                    )
                }
            }
            GridParticipantsView(
                participants = otherParticipants,
                rowsLimit = participantHeightLimit
            )
        }
    }
}

@Composable
fun FullScreenVideoOverlay(
    sharingParticipant: ParticipantDetails,
    onMinimize: () -> Unit,
) {
    val configuration = LocalConfiguration.current
    val screenWidth = configuration.screenWidthDp.dp
    val screenHeight = configuration.screenHeightDp.dp

    Dialog(
        onDismissRequest = onMinimize,
        properties = DialogProperties(
            usePlatformDefaultWidth = false,
            decorFitsSystemWindows = false
        )
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color.Black, RoundedCornerShape(16.dp))
        ) {
            Box(
                modifier = Modifier
                    .size(width = screenHeight, height = screenWidth)
                    .align(Alignment.Center)
                    .clip(RoundedCornerShape(16.dp))
            ) {
                ParticipantScreenItem(
                    participant = sharingParticipant,
                    modifier = Modifier.fillMaxSize()
                )
            }

            IconButton(
                onClick = onMinimize,
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(8.dp)
            ) {
                Icon(
                    imageVector = Icons.Default.FullscreenExit,
                    contentDescription = "minimize button",
                    tint = Color.White
                )
            }
        }
    }
}

@Composable
fun DefaultParticipantLayout(allParticipants: List<ParticipantDetails>) {
    val numberOfParticipants = allParticipants.size

    val layoutType = when (numberOfParticipants) {
        1 -> LayoutType.SINGLE
        2 -> LayoutType.TWO
        in 3..4 -> LayoutType.GRID_TWO
        in 5..6 -> LayoutType.GRID_THREE
        else -> LayoutType.GRID_FOUR
    }

    when (layoutType) {
        LayoutType.SINGLE -> SingleParticipantView(participant = allParticipants)
        LayoutType.TWO -> TwoParticipantsView(participants = allParticipants)
        LayoutType.GRID_TWO -> GridParticipantsView(
            participants = allParticipants,
            rowsLimit = 2.0
        )

        LayoutType.GRID_THREE -> GridParticipantsView(
            participants = allParticipants,
            rowsLimit = 3.0
        )

        LayoutType.GRID_FOUR -> GridParticipantsView(
            participants = allParticipants,
            rowsLimit = 4.0
        )
    }
}

@Composable
private fun SingleParticipantView(participant: List<ParticipantDetails>) {
    Box(modifier = Modifier.fillMaxSize()) {
        val participantDetails = participant[0]
        ParticipantVideoItem(
            micEnabled = participantDetails.micEnabled,
            camEnabled = participantDetails.camEnabled,
            videoTrack = participantDetails.videoTrack,
            username = participantDetails.username,
            modifier = Modifier.fillMaxSize()
        )
    }
}

@Composable
private fun TwoParticipantsView(participants: List<ParticipantDetails>) {
    val localParticipant = participants.find { it.id is ParticipantDetails.Id.Local }
    val remoteParticipant = participants.find { it.id !is ParticipantDetails.Id.Local }

    Box(
        modifier = Modifier.fillMaxSize()
    ) {
        ParticipantVideoItem(
            camEnabled = remoteParticipant?.camEnabled ?: false,
            micEnabled = remoteParticipant?.micEnabled ?: false,
            videoTrack = remoteParticipant?.videoTrack,
            username = remoteParticipant?.username.orEmpty(),
            modifier = Modifier.fillMaxSize()
        )
        ParticipantVideoItem(
            camEnabled = localParticipant?.camEnabled ?: false,
            micEnabled = localParticipant?.micEnabled ?: false,
            videoTrack = localParticipant?.videoTrack,
            username = localParticipant?.username.orEmpty(),
            modifier = Modifier
                .padding(4.dp)
                .height(getParticipantItemHeight(2.5))
                .width(getParticipantItemWidth())
                .clip(RoundedCornerShape(16.dp))
                .align(Alignment.BottomEnd)
        )
    }
}

@Composable
fun GridParticipantsView(
    participants: List<ParticipantDetails>,
    rowsLimit: Double,
) {
    val listState = rememberLazyListState()
    val rows = participants.chunked(2)

    val participantStates = remember {
        mutableStateMapOf<String, Triple<Boolean, Boolean, MediaStreamTrack?>>().apply {
            participants.forEach { participant ->
                put(
                    participant.id.toString(),
                    Triple(participant.camEnabled, participant.micEnabled, participant.videoTrack)
                )
            }
        }
    }

    val localParticipantState = remember {
        mutableStateOf(
            Triple(
                participants.find { it.id is ParticipantDetails.Id.Local }?.camEnabled ?: true,
                participants.find { it.id is ParticipantDetails.Id.Local }?.micEnabled ?: true,
                participants.find { it.id is ParticipantDetails.Id.Local }?.videoTrack
            )
        )
    }

    LaunchedEffect(participants) {
        participants.forEach { participant ->
            if (participant.id is ParticipantDetails.Id.Local) {
                localParticipantState.value = Triple(
                    participant.camEnabled,
                    participant.micEnabled,
                    participant.videoTrack
                )
            } else {
                participantStates[participant.id.toString()] = Triple(
                    participant.camEnabled,
                    participant.micEnabled,
                    participant.videoTrack
                )
            }
        }
    }

    LazyColumn(
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxSize(),
        state = listState
    ) {
        items(
            items = rows,
            key = { rowParticipants -> rowParticipants.joinToString { it.id.toString() } }
        ) { rowParticipants ->
            LazyRow(
                horizontalArrangement = if (rowParticipants.size == 1) {
                    Arrangement.Center
                } else {
                    Arrangement.SpaceEvenly
                },
                modifier = Modifier.fillMaxWidth()
            ) {
                items(
                    items = rowParticipants,
                    key = { participant -> participant.id.toString() }
                ) { participant ->
                    val (isCameraOn, isMicOn, videoTrack) = if (participant.id is ParticipantDetails.Id.Local) {
                        localParticipantState.value
                    } else {
                        participantStates[participant.id.toString()] ?: Triple(true, true, null)
                    }

                    ParticipantVideoItem(
                        modifier = Modifier
                            .height(getParticipantItemHeight(rowsLimit))
                            .width(getParticipantItemWidth())
                            .padding(4.dp)
                            .clip(RoundedCornerShape(16.dp)),
                        camEnabled = isCameraOn,
                        micEnabled = isMicOn,
                        videoTrack = videoTrack,
                        username = participant.username
                    )
                }
            }
        }
    }
}

@Composable
fun ParticipantVideoItem(
    modifier: Modifier,
    camEnabled: Boolean,
    micEnabled: Boolean,
    videoTrack: MediaStreamTrack?,
    username: String,
) {
    Box(modifier = modifier) {
        if (camEnabled && videoTrack != null) {
            AndroidView(
                factory = { context ->
                    VideoView(context).apply {
                        track = videoTrack
                    }
                },
                modifier = modifier.fillMaxSize()
            )

            Box(
                modifier = Modifier
                    .padding(16.dp)
                    .background(Color.Black, RoundedCornerShape(16.dp))
                    .padding(horizontal = 12.dp, vertical = 8.dp)
                    .align(Alignment.BottomStart)
            ) {
                Text(
                    text = username,
                    color = Color.White,
                    textAlign = TextAlign.Center,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        } else {
            Box(
                modifier = modifier
                    .fillMaxSize()
                    .background(Color.Black)
                    .clip(RoundedCornerShape(16.dp))
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center,
                    modifier = Modifier.fillMaxSize()
                ) {
                    InitialsView(username, 80.dp)

                    Text(
                        text = username,
                        modifier = Modifier.padding(top = 4.dp),
                        color = Color.White,
                        textAlign = TextAlign.Center
                    )
                }
            }
        }

        if (!micEnabled) {
            Box(
                modifier = Modifier
                    .padding(8.dp)
                    .size(40.dp)
                    .background(MaterialTheme.colorScheme.error, shape = CircleShape)
                    .align(Alignment.TopEnd)
            ) {
                Icon(
                    imageVector = Icons.Default.MicOff,
                    contentDescription = "mic off",
                    tint = Color.White,
                    modifier = Modifier
                        .size(24.dp)
                        .align(Alignment.Center)
                )
            }
        }
    }
}

@Composable
fun ParticipantScreenItem(participant: ParticipantDetails, modifier: Modifier = Modifier) {
    Box(modifier = modifier) {
        if (participant.screenTrack != null) {
            AndroidView(
                factory = { context ->
                    VideoView(context).apply {
                        track = participant.screenTrack
                    }
                },
                modifier = Modifier.fillMaxSize()
            )
        } else {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color.Black)
                    .clip(RoundedCornerShape(16.dp))
            ) {
                Text(
                    text = stringResource(R.string.sharing),
                    modifier = Modifier.align(Alignment.Center),
                    color = Color.White
                )
            }
        }
    }
}

enum class LayoutType {
    SINGLE, TWO, GRID_TWO, GRID_THREE, GRID_FOUR
}

@Composable
private fun getParticipantItemWidth(): Dp {
    val context = LocalContext.current
    return context.getScreenWidthByLimit()
}

@Composable
private fun getParticipantItemHeight(limit: Double): Dp {
    val context = LocalContext.current
    return context.getScreenHeightByLimit(limit)
}
