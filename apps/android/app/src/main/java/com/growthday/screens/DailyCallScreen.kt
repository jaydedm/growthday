package com.growthday.screens

import android.Manifest
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.google.accompanist.permissions.ExperimentalPermissionsApi
import com.google.accompanist.permissions.rememberMultiplePermissionsState
import com.growthday.R
import com.growthday.models.DailyCallViewModel
import com.growthday.services.api.FetchStatus
import com.growthday.utils.openAppSettings
import com.growthday.views.DialogButton
import com.growthday.views.DialogComponent
import kotlinx.coroutines.launch

@Composable
fun DailyCallScreen(
    url: String,
    token: String,
    slugId: String,
    viewModel: DailyCallViewModel = viewModel(),
) {
    val uiState by viewModel.uiState.collectAsState()
    val context = LocalContext.current
    LaunchedEffect(Unit) {
        viewModel.loadEntity(slugId)
    }

    Scaffold(
        topBar = {
            Row(
                horizontalArrangement = Arrangement.Start,
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = uiState.meetup?.title.orEmpty(),
                    modifier = Modifier.padding(16.dp)
                )
            }
        }
    ) { paddingValues ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(top = paddingValues.calculateTopPadding())
        ) {
            when (uiState.status) {
                FetchStatus.LOADING_DATA -> {
                    Box(
                        modifier = Modifier.fillMaxSize(),
                        contentAlignment = Alignment.Center
                    ) {
                        CircularProgressIndicator()
                    }
                }

                FetchStatus.SUCCESS -> {
                    MeetupCallContent(
                        slugId = slugId,
                        token = token,
                        url = url,
                        openAppSettings = {
                            openAppSettings(context)
                        }
                    )
                }

                else -> {
                    Box(
                        modifier = Modifier.fillMaxSize(),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = stringResource(R.string.something_went_wrong),
                            color = MaterialTheme.colorScheme.error
                        )
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalPermissionsApi::class)
@Composable
private fun MeetupCallContent(
    slugId: String,
    token: String,
    url: String,
    openAppSettings: () -> Unit,
) {
    val scope = rememberCoroutineScope()
    val permissionsState = rememberMultiplePermissionsState(
        listOf(Manifest.permission.RECORD_AUDIO, Manifest.permission.CAMERA)
    )
    if (permissionsState.allPermissionsGranted) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 12.dp)
        ) {
            Column(modifier = Modifier.align(Alignment.Center)) {
                Text(text = "Meetup: $slugId")
                Text(text = "Token: $token")
                Text(text = "URL: $url")
            }
        }
    } else {
        DialogComponent(
            title = "Permissions",
            body = AnnotatedString(
                if (permissionsState.shouldShowRationale) {
                    "The Camera and/or Audio permissions are denied. The Meetup cannot function without them."
                } else {
                    "The Camera and Audio permissions are important. Please grant all of them for the Meetup to function properly"
                }
            ),
            onDismissRequest = {},
            isCancelable = false,
            dialogButton = DialogButton(
                text = if (permissionsState.shouldShowRationale) {
                    "Open Settings"
                } else {
                    "Grant Permissions"
                },
                onClick = {
                    if (permissionsState.shouldShowRationale) {
                        openAppSettings()
                    } else {
                        scope.launch {
                            permissionsState.launchMultiplePermissionRequest()
                        }
                    }
                }
            )
        )
    }
}
