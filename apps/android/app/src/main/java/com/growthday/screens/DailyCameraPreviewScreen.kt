package com.growthday.screens

import android.Manifest
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChevronLeft
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.google.accompanist.permissions.ExperimentalPermissionsApi
import com.google.accompanist.permissions.rememberMultiplePermissionsState
import com.growthday.R
import com.growthday.navigation.LocalAuthNavController
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.InitialsView
import com.growthday.views.daily.DailyAudioPreview
import com.growthday.views.daily.DailyBottomControls
import com.growthday.views.daily.DailyCameraPreview
import com.growthday.views.daily.DailyPermissionDialog

@OptIn(ExperimentalPermissionsApi::class)
@Composable
fun DailyCameraPreviewScreen(displayName: String?) {
    var isCameraEnabled by remember { mutableStateOf(true) }
    var isMicEnabled by remember { mutableStateOf(true) }
    val permissionsState = rememberMultiplePermissionsState(
        listOf(Manifest.permission.CAMERA, Manifest.permission.RECORD_AUDIO)
    )
    val authNavController = LocalAuthNavController.current

    Scaffold(
        topBar = {
            Column(modifier = Modifier.padding(vertical = 24.dp, horizontal = 8.dp)) {
                Box(modifier = Modifier.fillMaxWidth()) {
                    IconButton(
                        onClick = { authNavController.navigateUp() },
                        modifier = Modifier.align(Alignment.CenterStart)
                    ) {
                        Icon(
                            imageVector = Icons.Default.ChevronLeft,
                            contentDescription = "back button"
                        )
                    }

                    Text(
                        text = stringResource(R.string.get_started),
                        style = typography(TextVariant.Heading2),
                        modifier = Modifier.align(Alignment.Center)
                    )
                }

                Text(
                    text = stringResource(R.string.setup_your_audio_and_video_before_joining),
                    style = typography(TextVariant.BodySmall),
                    color = MaterialTheme.colorScheme.tertiary,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        },
        bottomBar = {
            DailyBottomControls(
                micEnabled = isMicEnabled,
                camEnabled = isCameraEnabled,
                toggleCam = {
                    isCameraEnabled = !isCameraEnabled
                },
                toggleMic = {
                    isMicEnabled = !isMicEnabled
                },
                showMoreOptions = {},
                showNotes = {},
                showChat = {}
            )
        }
    ) { paddingValues ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues),
            contentAlignment = Alignment.Center
        ) {
            if (permissionsState.allPermissionsGranted) {
                DailyAudioPreview(isMicEnabled = isMicEnabled)
                if (isCameraEnabled) {
                    DailyCameraPreview(
                        modifier = Modifier
                            .fillMaxWidth(0.8f)
                            .aspectRatio(9 / 16f)
                            .clip(RoundedCornerShape(16.dp))
                    )
                } else {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth(0.8f)
                            .aspectRatio(9 / 16f)
                            .clip(RoundedCornerShape(16.dp))
                            .background(Color.Black)
                    ) {
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center,
                            modifier = Modifier.fillMaxSize()
                        ) {
                            InitialsView(displayName.orEmpty(), 100.dp)

                            Text(
                                text = displayName.orEmpty(),
                                modifier = Modifier.padding(top = 8.dp),
                                color = Color.White
                            )
                        }
                    }
                }
            } else {
                DailyPermissionDialog(permissionsState)
            }
        }
    }
}
