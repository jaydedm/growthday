package com.growthday.screens

import ToolBar
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.lifecycle.viewmodel.compose.viewModel
import com.growthday.R
import com.growthday.models.ChallengeViewModel
import com.growthday.navigation.LocalAuthNavController
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.services.api.FetchStatus
import com.growthday.utils.Identifiers
import com.growthday.utils.ShareUrls
import com.growthday.views.ShareButton

@Composable
fun ChallengeScreen(
    challengeId: String,
    viewModel: ChallengeViewModel = viewModel(),
) {
    val uiState by viewModel.uiState.collectAsState()
    val authNavController = LocalAuthNavController.current

    LaunchedEffect(Unit) {
        viewModel.loadChallenge(challengeId)
    }

    Scaffold(
        topBar = {
            ToolBar(
                title = uiState.challenge?.title ?: stringResource(R.string.challenge_label),
                onBackClick = { authNavController.navigateUp() },
                actions = {
                    ShareButton(
                        url = uiState.challenge?.getShareUrl() ?: ShareUrls.CHALLENGE,
                        title = uiState.challenge?.title ?: Identifiers.Screens.Challenge.title,
                        onClick = {
                            AnalyticsService.track(
                                Click(
                                    name = "Challenge Share",
                                    type = ElementType.BUTTON,
                                    elementId = Identifiers.Screens.Challenge.shareButton,
                                )
                            )
                        }
                    )
                },
                isVisible = true
            )
        },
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
                    Box(
                        modifier = Modifier.fillMaxWidth(),
                        contentAlignment = Alignment.Center
                    ) {
                        val isJoined = uiState.challengeProgress != null

                        Box(
                            modifier = Modifier.fillMaxWidth(),
                            contentAlignment = Alignment.Center
                        ) {
                            Button(
                                onClick = {
                                    if (!isJoined) {
                                        viewModel.joinChallenge()
                                    }
                                },
                                enabled = !isJoined
                            ) {
                                Text(
                                    text = if (isJoined) "Joined" else "Join Challenge"
                                )
                            }
                        }
                    }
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
