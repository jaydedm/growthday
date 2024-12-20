package com.growthday.views.player

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.extensions.toHourMinSecString
import com.growthday.models.ChallengeTaskModel
import com.growthday.models.mediaPlayer.MediaPlayerViewModel
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.models.state.MediaPlayerUIState
import com.growthday.styles.DayBreak
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import kotlinx.coroutines.launch

@Composable
fun TaskDailyFirePlayer(
    task: ChallengeTaskModel,
    playerModel: MediaPlayerViewModel,
    isEnabled: Boolean,
) {
    val isPlaying by playerModel.isPlaying.observeAsState(false)
    val currentPosition by playerModel.currentPosition.observeAsState(0L)
    val item by playerModel.currentMediaItem.observeAsState(null)
    val mediaItemDuration by playerModel.mediaItemDuration.observeAsState(0)

    val currentMediaDuration =
        if (item?.mediaMetadata?.title == task.title) mediaItemDuration else 0
    val currentMediaPosition = if (item?.mediaMetadata?.title == task.title) currentPosition else 0
    val isCurrentTaskPlaying = item?.mediaMetadata?.title == task.title && isPlaying

    Column {
        Row(
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.fillMaxWidth()
        ) {
            PlayPauseButton(isCurrentTaskPlaying, task, currentMediaDuration, isEnabled)
            DurationIndicator(currentMediaDuration, currentMediaPosition)
        }
        Spacer(modifier = Modifier.height(8.dp))
        PlaybackProgressIndicator(
            modifier = Modifier.height(8.dp)
        )
    }
}

@Composable
private fun PlayPauseButton(
    isPlaying: Boolean,
    task: ChallengeTaskModel,
    mediaItemDuration: Long,
    isEnabled: Boolean
) {
    val playerModel = rememberPlayerViewModel()
    val scope = rememberCoroutineScope()

    fun resetPlayer() {
        MediaPlayerUIState.isVisible.value = false
        playerModel.stop()
    }

    fun handlePlayPause() {
        if (isEnabled) {
            if (!isPlaying) {
                if (mediaItemDuration > 0) {
                    playerModel.play()
                } else {
                    task.apply {
                        resetPlayer()
                        getMediaItem().let {
                            playerModel.initialize()
                            playerModel.add(listOf(it))
                        }
                    }
                }
            } else {
                playerModel.pause()
            }
        }
    }

    Box(
        modifier = Modifier
            .background(DayBreak, CircleShape)
            .padding(4.dp)
            .clickable { scope.launch { handlePlayPause() } }
    ) {
        if (!isPlaying) {
            Icon(
                imageVector = Icons.Filled.PlayArrow,
                contentDescription = "Play button",
                tint = MaterialTheme.colorScheme.onPrimary,
                modifier = Modifier.size(16.dp)
            )
        } else {
            Icon(
                painterResource(id = R.drawable.pause_mini),
                contentDescription = "Pause button",
                tint = MaterialTheme.colorScheme.onPrimary,
                modifier = Modifier.size(16.dp)
            )
        }
    }
}

@Composable
private fun DurationIndicator(mediaItemDuration: Long, currentPosition: Long) {
    if (mediaItemDuration > 0) {
        Row(
            horizontalArrangement = Arrangement.spacedBy(4.dp),
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .background(DayBreak, CircleShape)
                .padding(4.dp)
        ) {
            Icon(
                painter = painterResource(id = R.drawable.clock),
                tint = MaterialTheme.colorScheme.onPrimary,
                contentDescription = "Duration Icon",
                modifier = Modifier.size(16.dp)
            )
            Text(
                text = "${currentPosition.toHourMinSecString()} / ${mediaItemDuration.toHourMinSecString()}",
                style = typography(textVariant = TextVariant.BodySmall),
                color = MaterialTheme.colorScheme.onPrimary
            )
        }
    }
}

