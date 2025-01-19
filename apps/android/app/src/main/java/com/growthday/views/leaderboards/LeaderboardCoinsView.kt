package com.growthday.views.leaderboards

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.enums.LeaderboardType
import com.growthday.models.state.LeaderboardState
import com.growthday.models.state.Leaderboards
import com.growthday.models.state.SyncLeaderboardsState
import com.growthday.screens.LocalLeaderboardViewModelProvider
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.GrowthCoinIcon
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun LeaderboardCoinsView() {
    val viewModel = LocalLeaderboardViewModelProvider.current
    val state by viewModel.state.collectAsState()
    val leaderboardState = (state as? LeaderboardState.Data)?.leaderboards
    val coinsLeaderboard = (leaderboardState as? Leaderboards.Data)?.coinsLeaderboard

    Box(modifier = Modifier.fillMaxSize()) {
        LazyColumn(
            horizontalAlignment = Alignment.Start,
            verticalArrangement = Arrangement.Top,
            modifier = Modifier.align(Alignment.TopCenter)
        ) {

            item {
                Spacer(modifier = Modifier.padding(vertical = 14.dp))
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 24.dp),
                ) {
                    Box(modifier = Modifier.weight(1f)) {
                        CoinsThisMonthCard()
                    }
                    Box(modifier = Modifier.weight(1f)) {
                        TotalCoinsCard()
                    }
                }
                Spacer(modifier = Modifier.padding(vertical = 14.dp))
            }

            item {
                CoinDetailsCard()
                Spacer(modifier = Modifier.padding(vertical = 14.dp))
            }

            item {
                LeaderboardListHeader(
                    leaderboardType = LeaderboardType.COINS
                )
            }

            coinsLeaderboard?.let {
                leaderboardItems(
                    state = it,
                    leaderboardType = LeaderboardType.COINS,
                    fetchMoreItems = {
                        viewModel.loadMoreCoinsLeaderboards()
                    }
                ) { rank, leaderboard, score, backgroundColor ->
                    LeaderboardListItem(
                        rank = rank,
                        name = leaderboard.profile!!.displayName,
                        score = score,
                        backgroundColor = backgroundColor
                    )
                }
            }
        }
    }
}

@Composable
private fun CoinsThisMonthCard() {
    val viewModel = LocalLeaderboardViewModelProvider.current
    val state by viewModel.state.collectAsState()
    val leaderboardState = (state as? LeaderboardState.Data)?.leaderboards
    val ownerLeaderboard = (leaderboardState as? Leaderboards.Data)?.ownerLeaderboard
    val data = ownerLeaderboard as? SyncLeaderboardsState.Data

    val totalCoins = data?.items?.firstOrNull()?.totalCoinsCount ?: 0
    val sdf = SimpleDateFormat("MMM yyyy", Locale.getDefault())

    CoinCard(
        title = stringResource(R.string.this_month),
        subtitle = sdf.format(Date()),
        coinCount = totalCoins
    )
}

@Composable
private fun TotalCoinsCard() {
    val viewModel = LocalLeaderboardViewModelProvider.current
    val userProfile by viewModel.userProfile.collectAsState()
    val totalCoins = userProfile?.totalCoinsCount
    val profileCreateDate = userProfile?.createdAt?.toDate()

    if (totalCoins != null && profileCreateDate != null) {
        val sdf = SimpleDateFormat("MMM yyyy", Locale.getDefault())
        val createDateString = sdf.format(profileCreateDate)
        CoinCard(
            title = stringResource(R.string.total_coins),
            subtitle = "${stringResource(R.string.since)} $createDateString",
            coinCount = totalCoins
        )
    }
}

@Composable
private fun CoinDetailsCard() {
    Surface(
        color = MaterialTheme.colorScheme.background,
        shadowElevation = 8.dp,
        shape = RoundedCornerShape(8.dp),
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 24.dp)
    ) {
        Text(
            stringResource(R.string.coin_leaderboard_details),
            style = typography(TextVariant.Body),
            textAlign = TextAlign.Center,
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp)
        )
    }
}

@Composable
private fun CoinCard(
    title: String,
    subtitle: String,
    coinCount: Int,
) {
    Surface(
        color = MaterialTheme.colorScheme.background,
        shadowElevation = 8.dp,
        shape = RoundedCornerShape(8.dp),
        modifier = Modifier
            .fillMaxWidth()
    ) {
        Column(
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.Start,
            modifier = Modifier.padding(14.dp)
        ) {
            Text(
                text = title,
                style = typography(TextVariant.Heading5)
            )
            Spacer(modifier = Modifier.padding(vertical = 4.dp))
            Text(
                text = subtitle,
                style = typography(TextVariant.Body)
            )
            Spacer(modifier = Modifier.padding(vertical = 4.dp))
            Row(
                horizontalArrangement = Arrangement.Center
            ) {
                GrowthCoinIcon(modifier = Modifier.size(24.dp))
                Spacer(modifier = Modifier.padding(horizontal = 2.dp))
                Text(
                    text = coinCount.toString(),
                    style = typography(TextVariant.Heading3).copy(fontWeight = FontWeight.Bold)
                )
            }
        }
    }
}
