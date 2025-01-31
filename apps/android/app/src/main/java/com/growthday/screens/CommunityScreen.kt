package com.growthday.screens

import android.annotation.SuppressLint
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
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
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.growthday.R
import com.growthday.enums.Entitlement
import com.growthday.enums.OfferPlacement
import com.growthday.models.CommunityViewModel
import com.growthday.models.state.Tab
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.styles.DayBreak
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.LocalPaywallProviderModel
import com.growthday.views.community.CommunityChatTabScreen
import com.growthday.views.community.CommunityFeedList
import com.growthday.views.community.CommunityMeetupTabScreen

@SuppressLint("CoroutineCreationDuringComposition")
@Composable
fun CommunityScreen(
    onBottomBarVisibilityChange: (Boolean) -> Unit,
    tab: Tab?,
    viewModel: CommunityViewModel = viewModel(),
) {
    val tabState by viewModel.tabState.collectAsState()
    val authNavController = LocalAuthNavController.current

    LaunchedEffect(tab) {
        tab?.let { viewModel.onTabSelected(it) }
    }

    Scaffold(
        topBar = {
            Column(modifier = Modifier.background(MaterialTheme.colorScheme.onPrimary)) {
                Text(
                    text = stringResource(R.string.community),
                    style = typography(TextVariant.Heading3),
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp)
                )
                TabsSection(
                    selectedTab = tabState.selectedTab,
                    onTabSelected = { tab ->
                        viewModel.onTabSelected(tab)
                    }
                )
            }
        }
    ) { paddingValues ->
        Column(modifier = Modifier.padding(top = paddingValues.calculateTopPadding())) {
            when (tabState.selectedTab) {
                Tab.Meetup -> CommunityMeetupTabScreen(
                    navigateToMeetupDetail = { slugId ->
                        authNavController.navigate(
                            Screen.MeetupDetails.createRoute(mapOf("meetupId" to slugId))
                        )
                    }
                )

                Tab.Feed -> FeedTab {
                    authNavController.navigate(Screen.FeedDetails.route)
                }

                Tab.Chat -> CommunityChatTabScreen(onBottomBarVisibilityChange)
            }
        }
    }
}

@Composable
private fun FeedTab(navigateToDetails: () -> Unit) {
    Row(
        Modifier
            .fillMaxSize()
            .imePadding(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center
    ) {
        CommunityFeedList(navigateToDetails = navigateToDetails)
    }
}

@Composable
private fun TabsSection(
    selectedTab: Tab,
    onTabSelected: (Tab) -> Unit,
) {
    val tabs = listOf(Tab.Feed, Tab.Chat, Tab.Meetup)
    val paywallProvider = LocalPaywallProviderModel.current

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
                onClick = {
                    if (tab == Tab.Chat) {
                        paywallProvider.showPaywallForLockedContent(
                            placement = OfferPlacement.MASTERY,
                            entitlements = Entitlement.baseSubscription,
                            validEntitlementsClickHandler = {
                                onTabSelected(tab)
                            },
                            onComplete = { hasPurchased ->
                                if (hasPurchased) onTabSelected(tab)
                            }
                        )
                    } else {
                        onTabSelected(tab)
                    }
                },
                selectedContentColor = LocalContentColor.current,
                unselectedContentColor = LocalContentColor.current.copy(alpha = 0.60f),
                text = {
                    Text(
                        text = when (tab) {
                            Tab.Feed -> stringResource(R.string.feed_label)
                            Tab.Chat -> stringResource(R.string.chat_label)
                            Tab.Meetup -> stringResource(R.string.meetups_label)
                        }
                    )
                }
            )
        }
    }
}
