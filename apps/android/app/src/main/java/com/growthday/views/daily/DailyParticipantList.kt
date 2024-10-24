package com.growthday.views.daily

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.MicOff
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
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
            DefaultParticipantLayout(allParticipants = allParticipants)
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
    Column(
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp)
    ) {
        ParticipantScreenItem(
            participant = sharingParticipant,
            modifier = Modifier
                .fillMaxWidth()
                .height(getParticipantItemHeight(sharingHeightLimit))
                .clip(RoundedCornerShape(16.dp))
        )
        Row(
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(16.dp))
        ) {
            GridParticipantsView(
                participants = otherParticipants,
                rowsLimit = participantHeightLimit
            )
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

@Composable
fun DefaultParticipantLayout(allParticipants: List<ParticipantDetails>) {
    val chunks = remember(allParticipants) { allParticipants.chunked(8) }
    LazyRow(
        modifier = Modifier.fillMaxWidth(),
        state = rememberLazyListState()
    ) {
        items(
            items = chunks,
            key = { chunk -> chunk.hashCode() }
        ) { participants ->
            Box(modifier = Modifier.fillParentMaxSize()) {
                when (participants.size) {
                    1 -> SingleParticipantView(
                        participant = participants
                    )

                    2 -> TwoParticipantsView(
                        participants = participants
                    )

                    3, 4 -> GridParticipantsView(
                        participants = participants,
                        rowsLimit = 2.0
                    )

                    5, 6 -> GridParticipantsView(
                        participants = participants,
                        rowsLimit = 3.0
                    )

                    7, 8 -> GridParticipantsView(
                        participants = participants,
                        rowsLimit = 4.0
                    )
                }
            }
        }
    }
}

@Composable
private fun SingleParticipantView(participant: List<ParticipantDetails>) {
    Box(modifier = Modifier.fillMaxSize()) {
        ParticipantVideoItem(
            participant = participant[0],
            modifier = Modifier.fillMaxSize()
        )
    }
}

@Composable
private fun TwoParticipantsView(participants: List<ParticipantDetails>) {
    Box(
        modifier = Modifier.fillMaxSize()
    ) {
        ParticipantVideoItem(
            participant = participants[0],
            modifier = Modifier.fillMaxSize()
        )
        ParticipantVideoItem(
            participant = participants[1],
            modifier = Modifier
                .padding(12.dp)
                .fillMaxHeight(0.4f)
                .fillMaxWidth(0.4f)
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
    val rows = participants.chunked(2)
    Column(
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxSize()
    ) {
        rows.forEach { rowParticipants ->
            Row(
                horizontalArrangement = if (rowParticipants.size == 1) {
                    Arrangement.Center
                } else {
                    Arrangement.SpaceEvenly
                },
                modifier = Modifier.fillMaxWidth()
            ) {
                rowParticipants.forEach { participant ->
                    ParticipantVideoItem(
                        participant = participant,
                        modifier = Modifier
                            .height(getParticipantItemHeight(rowsLimit))
                            .width(getParticipantItemWidth())
                            .padding(4.dp)
                            .clip(RoundedCornerShape(16.dp))
                    )
                }
            }
        }
    }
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

@Composable
fun ParticipantVideoItem(participant: ParticipantDetails?, modifier: Modifier) {
    Box(modifier = modifier) {
        if (participant != null) {
            if (participant.camEnabled && participant.videoTrack != null) {
                AndroidView(
                    factory = { context ->
                        VideoView(context).apply {
                            track = participant.videoTrack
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
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center,
                        modifier = Modifier.fillMaxSize()
                    ) {
                        InitialsView(participant.username, 80.dp)

                        Text(
                            text = participant.username,
                            modifier = Modifier.padding(top = 4.dp),
                            color = Color.White
                        )
                    }
                }
            }

            if (!participant.micEnabled) {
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
}
