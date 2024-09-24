package com.growthday.screens

import WebView
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.TabRowDefaults.SecondaryIndicator
import androidx.compose.material3.TabRowDefaults.tabIndicatorOffset
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.growthday.models.CommunityViewModel
import com.growthday.models.state.CommunityState
import com.growthday.models.state.Tab
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.styles.DayBreak
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun CommunityScreen(
    viewModel: CommunityViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val scrollState = rememberLazyListState()
    val authNavController = LocalAuthNavController.current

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
                                getNextBatch = viewModel::nextMeetupPage,
                                navigateToMeetupDetail = { slugId ->
                                    authNavController.navigate("${Screen.MeetupDetails.route}/$slugId")
                                }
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
                    // todo: show error state
                }
            }
        }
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
