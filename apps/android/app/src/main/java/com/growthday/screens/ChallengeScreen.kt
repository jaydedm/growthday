package com.growthday.screens

import ToolBar
import androidx.activity.compose.BackHandler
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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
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
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.NoteParentType
import com.growthday.R
import com.growthday.models.ChallengeViewModel
import com.growthday.models.ChallengeViewModel.ChallengeTab
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.services.api.FetchStatus
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Identifiers
import com.growthday.utils.ShareUrls
import com.growthday.views.MediaNote
import com.growthday.views.ShareButton
import com.growthday.views.comments.CommentListView
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ChallengeScreen(
    challengeId: String,
    viewModel: ChallengeViewModel = viewModel(),
) {
    val uiState by viewModel.uiState.collectAsState()
    val coinSnackState by viewModel.showCoinsSnackbarState.collectAsState()
    val authNavController = LocalAuthNavController.current
    val playerModel = rememberPlayerViewModel()
    val scope = rememberCoroutineScope()
    var showComments by remember { mutableStateOf(false) }
    var showNotes by remember { mutableStateOf(false) }
    val commentsSheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    val notesSheetState = rememberModalBottomSheetState()

    LaunchedEffect(Unit) {
        viewModel.loadChallenge(challengeId)
    }

    BackHandler(true) {
        playerModel.stop()
        authNavController.navigateUp()
    }

    val isUserInChallenge = uiState.challengeProgress != null

    Scaffold(
        topBar = {
            ToolBar(
                title = uiState.challenge?.title ?: stringResource(R.string.challenge_label),
                onBackClick = {
                    playerModel.stop()
                    authNavController.navigateUp()
                },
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
        bottomBar = {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(MaterialTheme.colorScheme.surfaceContainerLow)
                    .then(if (!isUserInChallenge) Modifier.blur(8.dp) else Modifier)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceEvenly
                ) {
                    ActionButton(
                        icon = painterResource(id = R.drawable.ic_comments),
                        text = stringResource(R.string.comments_label),
                        isUserInChallenge = isUserInChallenge
                    ) {
                        scope.launch {
                            showComments = true
                            commentsSheetState.show()
                        }
                    }
                    ActionButton(
                        icon = painterResource(id = R.drawable.ic_edit_alpha),
                        text = stringResource(R.string.notes_label),
                        isUserInChallenge = isUserInChallenge
                    ) {
                        scope.launch {
                            showNotes = true
                            notesSheetState.show()
                        }
                    }
                }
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
                    Column {
                        TabRow(
                            selectedTabIndex = uiState.selectedTab.ordinal,
                            modifier = Modifier.fillMaxWidth(),
                            containerColor = Color.Transparent,
                            contentColor = MaterialTheme.colorScheme.onBackground
                        ) {
                            Tab(
                                selected = uiState.selectedTab == ChallengeTab.INTRODUCTION,
                                onClick = { viewModel.selectTab(ChallengeTab.INTRODUCTION) },
                                text = { Text(stringResource(R.string.introduction_label)) },
                                selectedContentColor = LocalContentColor.current,
                                unselectedContentColor = LocalContentColor.current.copy(alpha = 0.60f)
                            )
                            Tab(
                                selected = uiState.selectedTab == ChallengeTab.TASKS,
                                onClick = { viewModel.selectTab(ChallengeTab.TASKS) },
                                text = { Text(stringResource(R.string.tasks_label)) },
                                selectedContentColor = LocalContentColor.current,
                                unselectedContentColor = LocalContentColor.current.copy(alpha = 0.60f)
                            )
                        }

                        when (uiState.selectedTab) {
                            ChallengeTab.INTRODUCTION -> ChallengeIntroductionTab(
                                uiState = uiState,
                                isUserInChallenge = isUserInChallenge,
                                joinChallenge = viewModel::joinChallenge,
                                openDayTask = viewModel::selectDayAndTasksTab
                            )

                            ChallengeTab.TASKS -> ChallengeTasksTab(
                                uiState = uiState,
                                isUserInChallenge = isUserInChallenge,
                                playerModel = playerModel,
                                selectedDayState = viewModel.selectedDayState,
                                onPreviousClick = viewModel::selectPreviousDay,
                                onNextClick = viewModel::selectNextDay,
                                onMarkCompleteClick = viewModel::completeChallengeTask,
                                coinSnackState = coinSnackState,
                                onClearCoinSnackbar = viewModel::onClearCoinSnackbar
                            )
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

            if (showComments) {
                ModalBottomSheet(
                    containerColor = MaterialTheme.colorScheme.background,
                    onDismissRequest = {
                        scope.launch {
                            commentsSheetState.hide()
                            showComments = false
                        }
                    },
                    sheetState = commentsSheetState
                ) {
                    CommentsBottomSheet(
                        challengeId = challengeId,
                        openPublicProfile = {
                            authNavController.navigate("${Screen.PublicProfile.route}/$it")
                        }
                    )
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
                    NotesBottomSheet(
                        challengeId = challengeId
                    )
                }
            }
        }
    }
}

@Composable
private fun NotesBottomSheet(challengeId: String) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxWidth()
    ) {
        MediaNote(challengeId, NoteParentType.ENTITY, EntityType.CHALLENGE)
    }
}

@Composable
private fun CommentsBottomSheet(challengeId: String, openPublicProfile: (String) -> Unit) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxWidth()
    ) {
        CommentListView(
            parentId = challengeId,
            threadId = challengeId,
            showImagePicker = true,
        ) {
            openPublicProfile(it)
        }
    }
}

@Composable
private fun ActionButton(
    icon: Painter,
    text: String,
    isUserInChallenge: Boolean,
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
                .clickable(enabled = isUserInChallenge, onClick = onClick),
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
            style = typography(textVariant = TextVariant.BodySmall),
            color = MaterialTheme.colorScheme.tertiary,
            modifier = Modifier.padding(top = 8.dp)
        )
    }
}
