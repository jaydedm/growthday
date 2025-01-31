package com.growthday.views.community

import android.annotation.SuppressLint
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.ExperimentalMaterialApi
import androidx.compose.material.pullrefresh.PullRefreshIndicator
import androidx.compose.material.pullrefresh.pullRefresh
import androidx.compose.material.pullrefresh.rememberPullRefreshState
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TileMode
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.amplifyframework.core.model.temporal.Temporal
import com.growthday.R
import com.growthday.models.CommunityMeetupListViewModel
import com.growthday.models.Meetup
import com.growthday.models.MeetupDetails
import com.growthday.models.SnackbarManager
import com.growthday.models.state.RSVPActionState
import com.growthday.views.meetup.AttendingSheet
import com.growthday.views.meetup.MeetupItem
import kotlinx.coroutines.launch

@SuppressLint("CoroutineCreationDuringComposition")
@OptIn(ExperimentalMaterial3Api::class, ExperimentalMaterialApi::class)
@Composable
fun CommunityMeetupTabScreen(
    navigateToMeetupDetail: (String) -> Unit,
    viewModel: CommunityMeetupListViewModel = hiltViewModel(),
) {
    val rsvpState by viewModel.rsvpState.collectAsState()

    val isExploreLoading by viewModel.isExploreLoading.collectAsState()
    val isHostingLoading by viewModel.isHostingLoading.collectAsState()

    val isExploreLoadingMore by viewModel.isExploreLoadingMore.collectAsState()
    val isHostingLoadingMore by viewModel.isHostingLoadingMore.collectAsState()

    val meetupItems by viewModel.exploreItems.collectAsState()
    val hostingItems by viewModel.hostingItems.collectAsState()

    val coroutineScope = rememberCoroutineScope()
    val exploreListState = rememberLazyListState()
    val hostingListState = rememberLazyListState()
    var showAttending by remember { mutableStateOf<Meetup?>(null) }
    val attendingState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    var selectedMeetupTab by remember { mutableIntStateOf(0) }

    LaunchedEffect(Unit) {
        viewModel.initialize()
    }

    val meetupTabs = listOf(
        stringResource(R.string.explore),
        stringResource(R.string.going),
        stringResource(R.string.hosting)
    )

    val listItems = when (selectedMeetupTab) {
        0 -> meetupItems
        1 -> meetupItems.filter { it.hasRsvp }
        2 -> hostingItems
        else -> emptyList()
    }

    val isHostingTab = selectedMeetupTab == 2

    val listState = if (isHostingTab) {
        hostingListState
    } else {
        exploreListState
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.onPrimary)
    ) {
        val pullRefreshState = rememberPullRefreshState(
            refreshing = false,
            onRefresh = {
                coroutineScope.launch {
                    viewModel.initialize()
                }
            }
        )

        Column {
            TabRow(
                selectedTabIndex = selectedMeetupTab,
                containerColor = Color.Transparent,
                contentColor = Color.Transparent,
                indicator = {},
                divider = {},
                modifier = Modifier
                    .padding(12.dp)
                    .height(46.dp)
            ) {
                meetupTabs.forEachIndexed { index, title ->
                    CommunityTab(
                        text = title,
                        isSelected = selectedMeetupTab == index,
                        onClick = { selectedMeetupTab = index }
                    )
                }
            }

            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .pullRefresh(pullRefreshState)
            ) {
                when {
                    isExploreLoading || isHostingLoading -> LoadingState()
                    listItems.isEmpty() -> EmptyScreenState()
                    else -> {
                        MeetupTabContent(
                            listState = listState,
                            listItems = listItems,
                            isHostingTab = isHostingTab,
                            navigateToMeetupDetail = navigateToMeetupDetail,
                            isExploreLoadingMore = isExploreLoadingMore,
                            isHostingLoadingMore = isHostingLoadingMore,
                            onCreateRSVP = viewModel::onCreateRSVP,
                            onLoadExplore = viewModel::loadExplore,
                            onLoadHosting = viewModel::loadHosting,
                        )
                    }
                }

                PullRefreshIndicator(
                    refreshing = false,
                    state = pullRefreshState,
                    modifier = Modifier.align(Alignment.TopCenter)
                )
            }
        }
    }

    when (rsvpState) {
        is RSVPActionState.ShowGuidelines -> {
            coroutineScope.launch {
                attendingState.show()
                showAttending = (rsvpState as RSVPActionState.ShowGuidelines).meetup
            }
        }

        RSVPActionState.Error -> {
            SnackbarManager.show(stringResource(R.string.something_went_wrong))
        }

        RSVPActionState.Idle -> {}
    }

    showAttending?.let {
        ModalBottomSheet(
            containerColor = MaterialTheme.colorScheme.background,
            onDismissRequest = {
                coroutineScope.launch {
                    attendingState.hide()
                    showAttending = null
                    viewModel.reset()
                }
            },
            sheetState = attendingState
        ) {
            AttendingMeetupBottomSheet(
                meetupTitle = it.title,
                meetupStartTime = it.startTime,
                meetupDuration = it.duration,
                meetupAgenda = it.agenda,
                meetupShareUrl = it.getShareUrl(),
                onClose = {
                    coroutineScope.launch {
                        attendingState.hide()
                        showAttending = null
                        viewModel.reset()
                    }
                }
            )
        }
    }
}

@Composable
private fun MeetupTabContent(
    listState: LazyListState,
    listItems: List<MeetupDetails>,
    isHostingTab: Boolean,
    navigateToMeetupDetail: (String) -> Unit,
    isExploreLoadingMore: Boolean,
    isHostingLoadingMore: Boolean,
    onCreateRSVP: (Meetup) -> Unit,
    onLoadHosting: () -> Unit,
    onLoadExplore: () -> Unit,
) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        state = listState
    ) {
        items(listItems) { item ->
            MeetupItem(
                item = item,
                isHostingTab = isHostingTab,
                navigateToMeetupDetails = navigateToMeetupDetail,
                onCreateRSVP = onCreateRSVP
            )
            HorizontalDivider(
                thickness = 1.dp,
                color = MaterialTheme.colorScheme.surface
            )

            LaunchedEffect(item.meetup.slugId) {
                if (item.meetup.slugId == listItems.lastOrNull()?.meetup?.slugId) {
                    if (isHostingTab) {
                        onLoadHosting()
                    } else {
                        onLoadExplore()
                    }
                }
            }
        }

        if (isExploreLoadingMore || isHostingLoadingMore) {
            item { LoadingState() }
        }
    }
}

@Composable
private fun EmptyScreenState() {
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier.fillMaxSize()
    ) {
        Text(stringResource(R.string.no_items_available))
    }
}

@Composable
private fun AttendingMeetupBottomSheet(
    meetupTitle: String,
    meetupStartTime: Temporal.DateTime?,
    meetupDuration: Double?,
    meetupAgenda: String,
    meetupShareUrl: String?,
    onClose: () -> Unit,
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxWidth()
    ) {
        AttendingSheet(
            title = meetupTitle,
            startTime = meetupStartTime,
            duration = meetupDuration,
            description = meetupAgenda,
            shareUrl = meetupShareUrl,
            onClose = onClose
        )
    }
}

@Composable
private fun LoadingState() {
    val shimmerColors = listOf(
        Color(0xFFE0E0E0),
        Color(0xFFCCCCCC),
        Color(0xFFE0E0E0)
    )

    val transition = rememberInfiniteTransition(label = "")
    val translateAnim by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1000f,
        animationSpec = infiniteRepeatable(
            animation = tween(
                durationMillis = 2000,
                easing = LinearEasing
            ),
            repeatMode = RepeatMode.Restart
        ), label = ""
    )

    val brush = Brush.linearGradient(
        colors = shimmerColors,
        start = Offset(translateAnim, translateAnim),
        end = Offset(translateAnim + 200f, translateAnim + 200f),
        tileMode = TileMode.Mirror
    )

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        repeat(3) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .padding(vertical = 12.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    repeat(3) {
                        Spacer(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(20.dp)
                                .background(brush, shape = MaterialTheme.shapes.small)
                        )
                    }
                }

                Spacer(modifier = Modifier.width(16.dp))

                Spacer(
                    modifier = Modifier
                        .size(108.dp)
                        .background(brush, shape = CircleShape)
                )

                Spacer(modifier = Modifier.width(4.dp))
            }

            HorizontalDivider(modifier = Modifier.background(brush), thickness = 0.5.dp)
        }
    }
}
