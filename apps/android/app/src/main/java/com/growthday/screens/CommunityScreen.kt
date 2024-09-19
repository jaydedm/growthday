package com.growthday.screens

import WebView
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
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
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.growthday.models.CommunityViewModel
import com.growthday.models.MeetupItemModel
import com.growthday.models.Tab
import com.growthday.styles.DayBreak
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun CommunityScreen(viewModel: CommunityViewModel = hiltViewModel()) {
    val state by viewModel.uiState.collectAsState()
    val scrollState = rememberLazyListState()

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
            if (state.isTopBarVisible) {
                Column(modifier = Modifier.background(MaterialTheme.colorScheme.onPrimary)) {
                    Text(
                        text = "Community",
                        style = typography(TextVariant.Heading3),
                        modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp)
                    )
                    TabsSection(state.selectedTab, onTabSelected = { tab ->
                        viewModel.onTabSelected(tab)
                    })
                }
            }
        }
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .padding(top = paddingValues.calculateTopPadding())
                .background(MaterialTheme.colorScheme.surfaceVariant)
        ) {
            when (state.selectedTab) {
                Tab.Meetup -> {
                    MeetupTabs(
                        viewModel = viewModel,
                        scrollState = scrollState,
                        topBarVisible = state.isTopBarVisible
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
    }
}

@Composable
fun TabsSection(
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

@Composable
fun MeetupTabs(viewModel: CommunityViewModel, scrollState: LazyListState, topBarVisible: Boolean) {
    val meetupTabs = listOf("Explore", "Going", "Hosting")
    var selectedMeetupTab by remember { mutableIntStateOf(0) }

    if (topBarVisible) {
        Box(
            modifier = Modifier
                .background(MaterialTheme.colorScheme.onPrimary)
                .padding(12.dp)
        ) {
            TabRow(
                selectedTabIndex = selectedMeetupTab,
                containerColor = Color.Transparent,
                contentColor = Color.Transparent,
                indicator = {},
                divider = {},
                modifier = Modifier.height(46.dp)
            ) {
                meetupTabs.forEachIndexed { index, title ->
                    CustomTab(
                        text = title,
                        isSelected = selectedMeetupTab == index,
                        onClick = { selectedMeetupTab = index }
                    )
                }
            }
        }
    }

    val listItems = when (selectedMeetupTab) {
        0 -> viewModel.exploreList
        1 -> viewModel.goingList
        2 -> viewModel.hostingList
        else -> emptyList()
    }

    if (listItems.isEmpty()) {
        EmptyScreenState()
    } else {
        LazyColumn(state = scrollState) {
            items(listItems) { item ->
                MeetupItem(item)
            }
        }
    }
}

@Composable
private fun CustomTab(
    text: String,
    isSelected: Boolean,
    onClick: () -> Unit,
) {
    val selectedColor = MaterialTheme.colorScheme.surfaceVariant
    val unselectedColor = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.9f)
    Box(
        modifier = Modifier
            .padding(horizontal = 4.dp)
            .height(50.dp)
            .background(
                color = if (isSelected) unselectedColor else selectedColor,
                shape = RoundedCornerShape(8.dp)
            )
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text,
            style = typography(textVariant = TextVariant.SubHeading2),
            color = if (isSelected) selectedColor else unselectedColor
        )
    }
}

@Composable
fun EmptyScreenState() {
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier.fillMaxSize()
    ) {
        Text("No items available")
    }
}

@Composable
fun MeetupItem(item: MeetupItemModel) {
    Column(
        modifier = Modifier
            .padding(top = 16.dp, start = 24.dp, end = 24.dp)
            .fillMaxWidth()
    ) {
        Text(text = item.dateTime)
        Text(text = item.title, fontWeight = FontWeight.Bold)
        Text(text = "${item.attendeeCount} Going")
        Spacer(modifier = Modifier.height(16.dp))
        HorizontalDivider(
            thickness = 1.dp,
            color = MaterialTheme.colorScheme.surface
        )
    }
}
