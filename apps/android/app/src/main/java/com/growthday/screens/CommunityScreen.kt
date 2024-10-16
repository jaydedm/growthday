package com.growthday.screens

import WebView
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.TabRowDefaults.SecondaryIndicator
import androidx.compose.material3.TabRowDefaults.tabIndicatorOffset
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.Meetup
import com.growthday.R
import com.growthday.models.CommunityViewModel
import com.growthday.models.MeetupDetails
import com.growthday.models.SnackbarManager
import com.growthday.models.getShareUrl
import com.growthday.models.state.CommunityState
import com.growthday.models.state.RSVPActionState
import com.growthday.models.state.Tab
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.styles.DayBreak
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.meetup.AttendingMeetupSheet
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CommunityScreen(
    viewModel: CommunityViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val rsvpState by viewModel.rsvpState.collectAsState()
    val scrollState = rememberLazyListState()
    val authNavController = LocalAuthNavController.current
    var showAttending by remember { mutableStateOf<Meetup?>(null) }
    val attendingState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    val scope = rememberCoroutineScope()

    LaunchedEffect(Unit) {
        viewModel.initialize()
    }

    val isScrollingUp by remember {
        derivedStateOf {
            val currentOffset = scrollState.firstVisibleItemScrollOffset
            currentOffset == 0 || scrollState.firstVisibleItemIndex == 0
        }
    }

    LaunchedEffect(isScrollingUp) {
        viewModel.updateTopBarVisibility(isScrollingUp)
    }

    Scaffold(
        topBar = {
            (state as? CommunityState.Data)?.let { data ->
                if (data.tabState.isTopBarVisible) {
                    Column(modifier = Modifier.background(MaterialTheme.colorScheme.onPrimary)) {
                        Text(
                            text = "Community",
                            style = typography(TextVariant.Heading3),
                            modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp)
                        )
                        TabsSection(
                            selectedTab = data.tabState.selectedTab,
                            onTabSelected = { tab ->
                                viewModel.onTabSelected(tab)
                            }
                        )
                    }
                }
            }
        }
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .padding(top = paddingValues.calculateTopPadding())
        ) {
            when (state) {
                is CommunityState.Data -> {
                    val data = state as CommunityState.Data
                    when (data.tabState.selectedTab) {
                        Tab.Meetup -> {
                            MeetupTabScreen(
                                exploreMeetupList = data.exploreMeetupList,
                                goingMeetupList = data.goingMeetupList,
                                hostingMeetupList = data.hostingMeetupList,
                                scrollState = scrollState,
                                topBarVisible = data.tabState.isTopBarVisible,
                                navigateToMeetupDetail = { slugId ->
                                    authNavController.navigate("${Screen.MeetupDetails.route}/$slugId")
                                },
                                onCreateRSVP = viewModel::onCreateRSVP
                            )
                        }

                        Tab.Feed -> {
                            WebView(url = "https://community.growthday.com/c/discussion?iframe=true")
                        }

                        Tab.Chat -> {
                            Text("Chat screen")
                        }
                    }
                }

                CommunityState.Initial.Loading -> {
                    Box(
                        modifier = Modifier.fillMaxSize(),
                        contentAlignment = Alignment.Center
                    ) {
                        CircularProgressIndicator()
                    }
                }

                CommunityState.Initial.Error -> {
                    SnackbarManager.show(stringResource(R.string.something_went_wrong))
                }
            }
        }
    }

    when (rsvpState) {
        is RSVPActionState.ShowGuidelines -> {
            scope.launch {
                attendingState.show()
                showAttending = (rsvpState as RSVPActionState.ShowGuidelines).meetup
            }
        }

        RSVPActionState.Loading -> {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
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
                scope.launch {
                    attendingState.hide()
                    showAttending = null
                    viewModel.reset()
                }
            },
            sheetState = attendingState
        ) {
            AttendingMeetupBottomSheet(
                meetupTitle = it.title.orEmpty(),
                meetupStartTime = it.startTime,
                meetupDuration = it.duration,
                meetupAgenda = it.agenda,
                meetupShareUrl = it.getShareUrl(),
                onClose = {
                    scope.launch {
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
        AttendingMeetupSheet(
            meetupTitle = meetupTitle,
            meetupStartTime = meetupStartTime,
            meetupDuration = meetupDuration,
            meetupAgenda = meetupAgenda,
            meetupShareUrl = meetupShareUrl,
            onClose = onClose
        )
    }
}


@Composable
private fun TabsSection(
    selectedTab: Tab,
    onTabSelected: (Tab) -> Unit,
) {
    val tabs = listOf(Tab.Feed, Tab.Chat, Tab.Meetup)

    TabRow(
        selectedTabIndex = tabs.indexOf(selectedTab),
        containerColor = Color.Transparent,
        contentColor = MaterialTheme.colorScheme.onBackground,
        indicator = { tabPositions ->
            SecondaryIndicator(
                modifier = Modifier.tabIndicatorOffset(tabPositions[tabs.indexOf(selectedTab)]),
                color = DayBreak
            )
        }
    ) {
        tabs.forEach { tab ->
            Tab(
                selected = selectedTab == tab,
                onClick = { onTabSelected(tab) },
                selectedContentColor = LocalContentColor.current,
                unselectedContentColor = LocalContentColor.current.copy(alpha = 0.60f),
                text = {
                    Text(
                        text = when (tab) {
                            Tab.Feed -> "Feed"
                            Tab.Chat -> "Chat"
                            Tab.Meetup -> "Meetup"
                        }
                    )
                }
            )
        }
    }
}
