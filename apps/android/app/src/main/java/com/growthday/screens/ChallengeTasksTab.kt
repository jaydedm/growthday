package com.growthday.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.isSystemInDarkTheme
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.ChevronLeft
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.zIndex
import coil.compose.SubcomposeAsyncImage
import coil.compose.SubcomposeAsyncImageContent
import com.amplifyframework.datastore.generated.model.Asset
import com.amplifyframework.datastore.generated.model.AssetType
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.R
import com.growthday.extensions.ActionContext
import com.growthday.models.ChallengeTaskModel
import com.growthday.models.mediaPlayer.MediaPlayerViewModel
import com.growthday.models.state.ChallengeUiState
import com.growthday.services.api.requests.getPlaybackMedia
import com.growthday.styles.DayBreak
import com.growthday.styles.DeepBlue
import com.growthday.styles.Neutral100
import com.growthday.styles.Neutral100_Dark
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.CustomHtmlTextComponent
import com.growthday.views.GrowthCoinSnackbar
import com.growthday.views.LocalPaywallProviderModel
import com.growthday.views.ShareContent
import com.growthday.views.player.TaskDailyFirePlayer
import kotlinx.coroutines.async
import kotlinx.coroutines.flow.StateFlow

@Composable
fun ChallengeTasksTab(
    uiState: ChallengeUiState,
    isUserInChallenge: Boolean,
    playerModel: MediaPlayerViewModel,
    selectedDayState: StateFlow<Int>,
    onPreviousClick: () -> Unit,
    onNextClick: () -> Unit,
    onMarkCompleteClick: (String, String) -> Unit,
    coinSnackState: Boolean,
    onClearCoinSnackbar: () -> Unit,
) {
    val context = LocalContext.current
    val isDarkMode = isSystemInDarkTheme()
    val columnColor = if (isDarkMode) Color.Black else Neutral100
    val dayStatusList = uiState.dayStatus
    val selectedDayIndex by selectedDayState.collectAsState()
    val selectedDayStatus = dayStatusList?.getOrNull(selectedDayIndex)
    val hasCompletedPreviousDay = selectedDayStatus?.isEnabled ?: true
    val restrictionMessage = when {
        !isUserInChallenge -> stringResource(R.string.join_challenge_to_unlock)
        uiState.challenge?.hasLockedMessage(context) != null -> uiState.challenge.hasLockedMessage(
            context
        )

        selectedDayStatus?.nextDayRestrictionMessage != null -> selectedDayStatus.nextDayRestrictionMessage
        !hasCompletedPreviousDay -> stringResource(R.string.unlock_after_finishing_the_previous_day)
        else -> null
    }
    val isReadOnly = selectedDayStatus?.isDayCompleted == true

    val challengeId = uiState.challenge?.id
    val progressId = uiState.challengeProgress?.id

    val isEnabled = restrictionMessage == null

    val lazyListStateMap = remember { mutableMapOf<Int, LazyListState>() }
    val lazyListState = lazyListStateMap.getOrPut(selectedDayIndex) { rememberLazyListState() }

    LaunchedEffect(selectedDayIndex) {
        lazyListState.scrollToItem(0)
    }

    Box(
        modifier = Modifier.fillMaxSize()
    ) {
        Column(
            modifier = Modifier.fillMaxSize()
        ) {
            TaskHeader(
                currentDayIndex = selectedDayIndex,
                totalDays = dayStatusList?.size ?: 0,
                onPreviousClick = onPreviousClick,
                onNextClick = onNextClick,
                isFirstDay = selectedDayIndex == 0,
                isLastDay = selectedDayIndex == (dayStatusList?.size?.minus(1) ?: 0),
                dayTitle = selectedDayStatus?.day?.title.orEmpty()
            )

            LazyColumn(
                modifier = Modifier
                    .background(columnColor)
                    .fillMaxWidth()
                    .then(if (!isEnabled) Modifier.blur(16.dp) else Modifier),
                state = lazyListState
            ) {
                selectedDayStatus?.day?.tasks?.let { items ->
                    itemsIndexed(items) { index, task ->
                        TaskItem(
                            task = task,
                            playerModel = playerModel,
                            taskIndex = index + 1,
                            asset = task.assets?.firstOrNull(),
                            imageUrl = task.images?.firstOrNull()?.url,
                            challengeId = challengeId,
                            progressId = progressId,
                            dayId = selectedDayStatus.day.id,
                            onMarkCompleteClick = {
                                onMarkCompleteClick(selectedDayStatus.day.id, it)
                            },
                            onShareClick = {
                                onMarkCompleteClick(selectedDayStatus.day.id, it)
                            },
                            isEnabled = isEnabled,
                            isReadOnly = isReadOnly
                        )
                    }
                }

                item {
                    Spacer(modifier = Modifier.height(120.dp))
                }
            }
        }

        GrowthCoinSnackbar(
            title = stringResource(R.string.tasks_completed),
            coinCount = 1,
            visible = coinSnackState,
            onDismiss = { onClearCoinSnackbar() }
        )

        if (!isEnabled) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .zIndex(1f),
                contentAlignment = Alignment.Center
            ) {
                Row(
                    modifier = Modifier
                        .background(Color.Black, RoundedCornerShape(10.dp))
                        .padding(12.dp)
                ) {
                    Icon(
                        imageVector = Icons.Outlined.Lock,
                        contentDescription = "lock icon",
                        modifier = Modifier.size(20.dp),
                        tint = Color.White,
                    )
                    Spacer(modifier = Modifier.width(10.dp))
                    Text(
                        text = restrictionMessage.orEmpty(),
                        style = typography(textVariant = TextVariant.Heading4),
                        textAlign = TextAlign.Center,
                        color = Color.White,
                    )
                }
            }
        }
    }
}

@Composable
fun TaskItem(
    task: ChallengeTaskModel,
    playerModel: MediaPlayerViewModel,
    taskIndex: Int,
    challengeId: String?,
    progressId: String?,
    dayId: String?,
    asset: Asset? = null,
    imageUrl: String? = null,
    onMarkCompleteClick: (String) -> Unit,
    onShareClick: (String) -> Unit,
    isEnabled: Boolean,
    isReadOnly: Boolean,
) {
    val context = LocalContext.current
    var playbackImage by remember { mutableStateOf<String?>(null) }
    var isMediaLoading by remember { mutableStateOf(false) }
    var isCompleteLoading by remember { mutableStateOf(false) }
    val paywallProvider = LocalPaywallProviderModel.current
    val isDarkMode = isSystemInDarkTheme()
    val backgroundColor = if (isDarkMode) Neutral100_Dark else Color.White
    val textColor = if (isDarkMode) Color.White else Color.Black

    val handleCompleteClick: (String) -> Unit = {
        isCompleteLoading = true
        onMarkCompleteClick(it)
        isCompleteLoading = false
    }

    LaunchedEffect(asset) {
        if (asset != null && imageUrl == null && (asset.assetType == AssetType.WISTIA_ID || asset.assetType == AssetType.VIDEO_URL)) {
            isMediaLoading = true
            val playbackContent = async { getPlaybackMedia(asset.locator, asset.assetType) }
            val content = playbackContent.await()
            playbackImage = content?.poster
            isMediaLoading = false
        }
    }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 8.dp, horizontal = 16.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 4.dp),
            horizontalArrangement = Arrangement.Start,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row {
                Icon(
                    imageVector = Icons.Default.CheckCircle,
                    contentDescription = "Check icon",
                    tint = if (task.completeTime != null) Color(0xFF4DBD51) else MaterialTheme.colorScheme.tertiary,
                    modifier = Modifier.size(20.dp)
                )

                Spacer(modifier = Modifier.width(8.dp))

                Text(
                    text = "Task $taskIndex",
                    style = typography(textVariant = TextVariant.Heading4),
                    color = textColor,
                )
            }

            Spacer(modifier = Modifier.weight(1f))

            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.clickable(
                    enabled = task.completeTime == null && !isCompleteLoading && task.entityType == EntityType.CHALLENGE_TASK_ITEM,
                    onClick = { handleCompleteClick(task.id) }
                )
            ) {
                Icon(
                    imageVector = Icons.Default.Check,
                    contentDescription = "Check icon",
                    tint = DeepBlue,
                    modifier = Modifier.size(16.dp)
                )
                Text(
                    text = if (task.completeTime != null) {
                        stringResource(R.string.completed_label)
                    } else {
                        stringResource(R.string.mark_complete)
                    },
                    color = DeepBlue,
                    style = typography(textVariant = TextVariant.ButtonSmall),
                    modifier = Modifier.padding(start = 4.dp)
                )
            }
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 8.dp)
                .background(
                    color = backgroundColor,
                    shape = RoundedCornerShape(8.dp)
                )
                .border(
                    border = BorderStroke(width = 1.dp, color = MaterialTheme.colorScheme.surface),
                    shape = RoundedCornerShape(8.dp)
                )
                .padding(16.dp)
        ) {
            Text(
                text = task.title.orEmpty(),
                style = typography(textVariant = TextVariant.Heading6),
                color = textColor
            )

            Spacer(modifier = Modifier.height(16.dp))

            when (task.entityType) {
                EntityType.CHALLENGE_TASK_ITEM -> {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.Center,
                        modifier = Modifier
                            .wrapContentHeight()
                            .clickable {
                                if ((asset != null && asset.assetType == AssetType.WISTIA_ID || asset?.assetType == AssetType.VIDEO_URL) && isEnabled) {
                                    task.act(
                                        ActionContext(
                                            playerModel = playerModel,
                                            appContext = context,
                                            paywallProvider = paywallProvider
                                        )
                                    )
                                }
                            }
                    ) {
                        if (asset?.assetType == AssetType.AUDIO_URL) {
                            TaskDailyFirePlayer(
                                task = task,
                                playerModel = playerModel,
                                isEnabled = isEnabled
                            )
                        } else {
                            if (isMediaLoading) {
                                Box(
                                    contentAlignment = Alignment.Center,
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    CircularProgressIndicator()
                                }
                            } else {
                                SubcomposeAsyncImage(
                                    model = imageUrl ?: playbackImage,
                                    success = {
                                        SubcomposeAsyncImageContent(
                                            modifier = Modifier
                                                .clip(RoundedCornerShape(8.dp))
                                                .fillMaxWidth(),
                                            contentScale = ContentScale.Fit,
                                        )
                                    },
                                    contentDescription = task.description
                                )
                            }
                        }
                    }
                }

                EntityType.CHALLENGE_TASK_JOURNAL -> {
                    val parentId = "$challengeId#$dayId#${task.id}#$progressId"

                    JournalTask(
                        taskId = task.id,
                        parentId = parentId,
                        isEnabled = isEnabled,
                        isReadOnly = isReadOnly,
                        onJournalCreated = onMarkCompleteClick
                    )
                }

                EntityType.CHALLENGE_TASK_SHARE -> {
                    Button(
                        onClick = {
                            if (isEnabled) {
                                ShareContent(context, task.getShareUrl(), task.title, null)
                                onShareClick(task.id)
                            }
                        },
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(text = stringResource(R.string.share_label))
                    }
                }

                else -> {}
            }

            Spacer(modifier = Modifier.height(16.dp))

            CustomHtmlTextComponent(
                html = task.description.orEmpty(),
                textColor = textColor
            )
        }
    }
}

@Composable
fun TaskHeader(
    currentDayIndex: Int,
    totalDays: Int,
    onPreviousClick: () -> Unit,
    onNextClick: () -> Unit,
    isFirstDay: Boolean,
    isLastDay: Boolean,
    dayTitle: String,
) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .background(MaterialTheme.colorScheme.onPrimary)
    ) {
        Column {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(
                    imageVector = Icons.Default.ChevronLeft,
                    contentDescription = "Previous Day",
                    modifier = Modifier
                        .size(32.dp)
                        .clickable(enabled = !isFirstDay, onClick = onPreviousClick),
                    tint = if (!isFirstDay) DayBreak else MaterialTheme.colorScheme.tertiary
                )

                Column(
                    modifier = Modifier.weight(1f),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = dayTitle,
                        style = typography(textVariant = TextVariant.Heading5),
                        textAlign = TextAlign.Center
                    )
                    Text(
                        text = "${currentDayIndex + 1} of $totalDays",
                        style = typography(textVariant = TextVariant.Caption),
                        color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f),
                        modifier = Modifier.padding(top = 6.dp)
                    )
                }

                Icon(
                    imageVector = Icons.Default.ChevronRight,
                    contentDescription = "Next Day",
                    modifier = Modifier
                        .size(32.dp)
                        .clickable(enabled = !isLastDay, onClick = onNextClick),
                    tint = if (!isLastDay) {
                        DayBreak
                    } else {
                        MaterialTheme.colorScheme.tertiary
                    }
                )
            }
            HorizontalDivider(
                thickness = 1.dp,
                color = MaterialTheme.colorScheme.surface
            )
        }
    }
}
