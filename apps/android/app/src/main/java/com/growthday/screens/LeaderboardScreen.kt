package com.growthday.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.growthday.R
import com.growthday.models.LeaderboardViewModel
import com.growthday.models.state.LeaderboardState
import com.growthday.models.state.LeaderboardType
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.leaderboards.LeaderboardAmbassadorsView
import com.growthday.views.leaderboards.LeaderboardCoinsView
import com.growthday.views.leaderboards.LeaderboardStreaksView
import com.growthday.views.leaderboards.LeaderboardTabs

@Composable
fun LeaderboardScreen(
    onBackTap: () -> Unit = {},
    viewModel: LeaderboardViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val selectedLeaderboardView =
        (state as? LeaderboardState.Data)?.uiState?.selectedTab ?: LeaderboardType.STREAKS

    Scaffold(
        topBar = {
            TopBar(
                state = state,
                onBackTap = onBackTap,
                onTabSelected = { tab ->
                    viewModel.setSelectedTab(tab)
                }
            )
        }
    ) { paddingValues ->
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
        ) {
            CompositionLocalProvider(
                LocalLeaderboardViewModelProvider provides viewModel,
                LocalCloseLeaderboardScreenProvider provides onBackTap
            ) {
                LeaderboardView(
                    type = selectedLeaderboardView,
                )
            }
        }
    }
}

@Composable
private fun LeaderboardView(
    type: LeaderboardType,
) {
    when (type) {
        LeaderboardType.STREAKS -> LeaderboardStreaksView()
        LeaderboardType.COINS -> LeaderboardCoinsView()
        LeaderboardType.AMBASSADORS -> LeaderboardAmbassadorsView()
    }
}

@Composable
private fun TopBar(
    state: LeaderboardState,
    onBackTap: () -> Unit = {},
    onTabSelected: (LeaderboardType) -> Unit,
) {
    Column(modifier = Modifier.fillMaxWidth()) {
        TopBarHeader(onBackTap)
        (state as? LeaderboardState.Data)?.let { data ->
            LeaderboardTabs(
                selectedTab = data.uiState.selectedTab,
                onTabSelected = { tab ->
                    onTabSelected(tab)
                }
            )
        }
    }

}

@Composable
private fun TopBarHeader(
    onBackTap: () -> Unit = {},
) {
    Spacer(modifier = Modifier.padding(vertical = 16.dp)) // TODO: REMOVE
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceAround,
    ) {
        IconButton(onClick = onBackTap) {
            Icon(
                imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                contentDescription = stringResource(R.string.back_nav_content_desc)
            )
        }
        Text(
            text = stringResource(R.string.monthly_leaderboards),
            style = typography(textVariant = TextVariant.Heading3),
        )
    }
}

val LocalLeaderboardViewModelProvider =
    compositionLocalOf<LeaderboardViewModel> { error("No Leaderboard ViewModel provided") }
val LocalCloseLeaderboardScreenProvider =
    compositionLocalOf<() -> Unit> { error("No Close Leaderboard Callback provided") }
