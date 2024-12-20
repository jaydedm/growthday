package com.growthday.views.player

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.Check
import androidx.compose.material3.Card
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.growthday.R
import com.growthday.models.mediaPlayer.PlaybackSpeedOptions
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.models.state.MediaPlayerUIState

@Composable
fun SettingsDialog() {
    var currentSettingsView by remember { mutableStateOf(SettingsContent.Main) }
    Dialog(
        onDismissRequest = { MediaPlayerUIState.settingsDialogueVisible.postValue(false) },
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Box(
            Modifier
                .fillMaxSize()
                .clickable { MediaPlayerUIState.settingsDialogueVisible.postValue(false) },
            contentAlignment = Alignment.BottomCenter
        ) {
            Card(
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .wrapContentHeight()
                    .padding(horizontal = 16.dp, vertical = 44.dp)
                    .clickable(enabled = false) {}
            ) {
                Column(
                    verticalArrangement = Arrangement.SpaceEvenly,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 8.dp, vertical = 6.dp),
                ) {
                    when (currentSettingsView) {
                        SettingsContent.Main ->
                            SpeedSelectButton { currentSettingsView = it }

                        SettingsContent.PlaybackSpeed ->
                            SpeedSettings {
                                currentSettingsView = SettingsContent.Main
                            }
                    }
                }
            }
        }
    }
}

@Composable
private fun SpeedSelectButton(onTap: (SettingsContent) -> Unit) {
    val playerModel = rememberPlayerViewModel()
    val currentSpeed by playerModel.playbackSpeed.observeAsState(PlaybackSpeedOptions.x1)
    Row(
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .fillMaxWidth()
            .height(40.dp)
            .clickable { onTap(SettingsContent.PlaybackSpeed) }
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(
                painterResource(id = R.drawable.playback_speed),
                contentDescription = "Close Player",
                tint = MaterialTheme.colorScheme.onSurface,
                modifier = Modifier
                    .size(20.dp)
            )
            Spacer(modifier = Modifier.padding(6.dp))
            Text(
                text = "Playback Speed",
            )

        }
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.End,
            modifier = Modifier.width(80.dp)
        ) {
            Text(
                text = currentSpeed.value.toString()
            )
            Icon(
                imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                contentDescription = "Close Player",
                tint = MaterialTheme.colorScheme.onBackground,
                modifier = Modifier
                    .size(20.dp)
            )
        }
    }
}

@Composable
private fun SpeedSettings(onBack: () -> Unit) {
    val playerModel = rememberPlayerViewModel()
    val currentSpeed by playerModel.playbackSpeed.observeAsState()
    Row {
        IconButton(onClick = { onBack() }) {
            Icon(
                imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                modifier = Modifier.fillMaxWidth(),
                contentDescription = "Close Player",
                tint = MaterialTheme.colorScheme.onSurface
            )
        }
    }
    PlaybackSpeedOptions.entries.forEach { speed ->
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier
                .fillMaxWidth()
                .height(40.dp)
                .clickable { playerModel.setPlaybackSpeed(speed) }
        ) {
            Row(
                horizontalArrangement = Arrangement.End,
                modifier = Modifier.fillMaxWidth(0.3F)
            ) {
                if (currentSpeed == speed) {
                    Icon(
                        imageVector = Icons.Default.Check,
                        contentDescription = "Close Player",
                        tint = MaterialTheme.colorScheme.onSurface
                    )
                }
            }
            Spacer(modifier = Modifier.padding(4.dp))
            Row(Modifier.fillMaxWidth(1F)) {
                Text(
                    text = speed.toString(),
                    textAlign = TextAlign.Right
                )
            }
        }
    }
}

enum class SettingsContent {
    Main, PlaybackSpeed
}
