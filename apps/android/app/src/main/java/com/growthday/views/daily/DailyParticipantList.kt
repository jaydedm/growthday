package com.growthday.views.daily

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.MicOff
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import co.daily.view.VideoView
import com.growthday.models.ParticipantDetails
import com.growthday.styles.DayBreak
import com.growthday.utils.getScreenHeightByLimit
import com.growthday.utils.getScreenWidthByLimit
import com.growthday.views.InitialsView
import dev.chrisbanes.snapper.ExperimentalSnapperApi
import dev.chrisbanes.snapper.rememberSnapperFlingBehavior

@OptIn(ExperimentalSnapperApi::class)
@Composable
fun DailyParticipantList(
    allParticipants: List<ParticipantDetails>,
) {
    val chunks = allParticipants.chunked(6)
    val listState = rememberLazyListState()
    val (currentPage, setCurrentPage) = remember { mutableIntStateOf(0) }

    Box(
        modifier = Modifier.fillMaxSize(),
    ) {
        LazyRow(
            modifier = Modifier.fillMaxWidth(),
            state = listState,
            flingBehavior = rememberSnapperFlingBehavior(listState)
        ) {
            itemsIndexed(chunks) { pageIndex, pageParticipants ->
                setCurrentPage(pageIndex)

                Box(modifier = Modifier.fillParentMaxSize()) {
                    if (pageIndex == 0) {
                        when (pageParticipants.size) {
                            1 -> SingleParticipantView(participant = pageParticipants[0])
                            2 -> TwoParticipantsView(participants = pageParticipants)
                            3 -> ThreeParticipantsView(participants = pageParticipants)
                            4 -> FourParticipantsView(participants = pageParticipants)
                            5 -> FiveParticipantsView(participants = pageParticipants)
                            6 -> SixParticipantsView(participants = pageParticipants)
                        }
                    } else {
                        GridParticipantsView(participants = pageParticipants)
                    }
                }
            }
        }

        if (chunks.size > 1) {
            Box(modifier = Modifier.align(Alignment.BottomCenter)) {
                PageIndicator(
                    currentPage = currentPage,
                    pageCount = chunks.size
                )
            }
        }
    }
}

@Composable
fun PageIndicator(currentPage: Int, pageCount: Int) {
    Row(
        horizontalArrangement = Arrangement.Center,
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .fillMaxWidth()
    ) {
        repeat(pageCount) { index ->
            Box(
                modifier = Modifier
                    .padding(2.dp)
                    .size(8.dp)
                    .clip(CircleShape)
                    .background(
                        if (index == currentPage) {
                            DayBreak
                        } else {
                            MaterialTheme.colorScheme.surfaceContainerLow
                        }
                    )
            )
        }
    }
}

@Composable
private fun SingleParticipantView(participant: ParticipantDetails) {
    Box(modifier = Modifier.fillMaxSize()) {
        ParticipantVideoItem(
            participant = participant,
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
                .size(getParticipantItemWidth())
                .clip(RoundedCornerShape(16.dp))
                .align(Alignment.BottomEnd)
        )
    }
}

@Composable
private fun ThreeParticipantsView(participants: List<ParticipantDetails>) {
    Column(
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxSize()
    ) {
        Row(
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier.fillMaxWidth()
        ) {
            ParticipantVideoItem(
                participant = participants[0],
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(end = 4.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
            ParticipantVideoItem(
                participant = participants[1],
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(start = 4.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
        }
        Row(
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier.fillMaxWidth()
        ) {
            ParticipantVideoItem(
                participant = participants[2],
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(top = 8.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
        }
    }
}

@Composable
private fun FourParticipantsView(participants: List<ParticipantDetails>) {
    Column(
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxSize()
    ) {
        Row(
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier.fillMaxWidth()
        ) {
            ParticipantVideoItem(
                participant = participants[0],
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(end = 4.dp, bottom = 4.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
            ParticipantVideoItem(
                participant = participants[1],
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(start = 4.dp, bottom = 4.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
        }
        Row(
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier.fillMaxWidth()
        ) {
            ParticipantVideoItem(
                participant = participants[2],
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(end = 4.dp, top = 4.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
            ParticipantVideoItem(
                participant = participants[3],
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(start = 4.dp, top = 4.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
        }
    }
}

@Composable
private fun FiveParticipantsView(participants: List<ParticipantDetails>) {
    Column(
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxSize()
    ) {
        Row(
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier.fillMaxWidth()
        ) {
            ParticipantVideoItem(
                participant = participants[0],
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(end = 4.dp, bottom = 4.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
            ParticipantVideoItem(
                participant = participants[1],
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(start = 4.dp, bottom = 4.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
        }
        Row(
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier.fillMaxWidth()
        ) {
            ParticipantVideoItem(
                participant = participants[2],
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(end = 4.dp, top = 4.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
            ParticipantVideoItem(
                participant = participants[3],
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(start = 4.dp, top = 4.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
        }
        Box(
            modifier = Modifier.fillMaxWidth(),
            contentAlignment = Alignment.Center
        ) {
            ParticipantVideoItem(
                participant = participants[4],
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(top = 8.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
        }
    }
}

@Composable
private fun SixParticipantsView(participants: List<ParticipantDetails>) {
    Column(
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxSize()
    ) {
        Row(
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier.fillMaxWidth()
        ) {
            ParticipantVideoItem(
                participant = participants[0],
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(end = 4.dp, bottom = 4.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
            ParticipantVideoItem(
                participant = participants[1],
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(start = 4.dp, bottom = 4.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
        }
        Row(
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier.fillMaxWidth()
        ) {
            ParticipantVideoItem(
                participant = participants[2],
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(end = 4.dp, top = 4.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
            ParticipantVideoItem(
                participant = participants[3],
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(start = 4.dp, top = 4.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
        }
        Row(
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier.fillMaxWidth()
        ) {
            ParticipantVideoItem(
                participant = participants[4],
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(end = 4.dp, top = 8.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
            ParticipantVideoItem(
                participant = participants[5],
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(start = 4.dp, top = 8.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
        }
    }
}

@Composable
fun GridParticipantsView(participants: List<ParticipantDetails>) {
    Column(
        verticalArrangement = Arrangement.Top,
        horizontalAlignment = Alignment.Start,
        modifier = Modifier
            .fillMaxSize()
            .padding(top = 22.dp)
    ) {
        Row(
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier.fillMaxWidth()
        ) {
            ParticipantVideoItem(
                participant = participants.getOrNull(0),
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(end = 4.dp, bottom = 4.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
            ParticipantVideoItem(
                participant = participants.getOrNull(1),
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(start = 4.dp, bottom = 4.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
        }

        Row(
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier.fillMaxWidth()
        ) {
            ParticipantVideoItem(
                participant = participants.getOrNull(2),
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(end = 4.dp, top = 4.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
            ParticipantVideoItem(
                participant = participants.getOrNull(3),
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(start = 4.dp, top = 4.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
        }

        Row(
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier.fillMaxWidth()
        ) {
            ParticipantVideoItem(
                participant = participants.getOrNull(4),
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(end = 4.dp, top = 8.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
            ParticipantVideoItem(
                participant = participants.getOrNull(5),
                modifier = Modifier
                    .height(getParticipantItemHeight())
                    .width(getParticipantItemWidth())
                    .padding(start = 4.dp, top = 8.dp)
                    .clip(RoundedCornerShape(16.dp))
            )
        }
    }
}

@Composable
private fun getParticipantItemWidth(): Dp {
    val context = LocalContext.current
    return context.getScreenWidthByLimit(limit = 2)
}

@Composable
private fun getParticipantItemHeight(): Dp {
    val context = LocalContext.current
    return context.getScreenHeightByLimit(limit = 3)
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
                        InitialsView(participant.username, 100.dp)

                        Text(
                            text = participant.username,
                            modifier = Modifier.padding(top = 8.dp),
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
        } else {
            Box(modifier = Modifier.fillMaxSize())
        }
    }
}
