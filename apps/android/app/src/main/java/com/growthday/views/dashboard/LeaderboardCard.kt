package com.growthday.views.dashboard

import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.models.state.StreakState
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun LeaderboardCard(
    streakState: StreakState.Data,
    onClick: () -> Unit = {},
) {

    Row(
        modifier = Modifier
            .padding(horizontal = 16.dp)
            .padding(bottom = 16.dp)
    ) {
        DashboardCardScaffold(
            backgroundColor = MaterialTheme.colorScheme.surfaceVariant,
            titleResId = R.string.streaks_and_leaderboard,
            headerIcon = { CardHeaderIcon() },
            onClick = { onClick() }
        ) {
            Content(
                highestStreakCount = streakState.highestMonthlyCount,
                activeStreakCount = streakState.activeCount
            )
        }
    }
}

@Composable
private fun CardHeaderIcon() {
    Icon(
        imageVector = Icons.AutoMirrored.Filled.ArrowForward,
        contentDescription = null,
        tint = MaterialTheme.colorScheme.primary,
        modifier = Modifier.size(25.dp)
    )
}

@Composable
private fun Content(
    highestStreakCount: Int,
    activeStreakCount: Int
) {

    val streakCount = if (activeStreakCount > highestStreakCount) {
        activeStreakCount
    } else {
        highestStreakCount
    }

    Spacer(modifier = Modifier.padding(top = 10.dp))
    Row(
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .border(
                    width = 1.dp,
                    color = Color.LightGray,
                    shape = RoundedCornerShape(8.dp)
                )
                .height(50.dp)
                .width(50.dp)
                .padding(4.dp)
        ) {
            ActiveStreakCounter(
                streakCount,
                countTextVariant = TextVariant.Heading3,
                spacing = 4.dp,
                modifier = Modifier
                    .height(40.dp)
                    .width(30.dp)
            )
        }
        Column(
            horizontalAlignment = Alignment.Start,
            modifier = Modifier.padding(start = 12.dp)
        ) {
            Text(
                text = stringResource(R.string.highest_streak_this_month),
                style = typography(TextVariant.Heading6).copy(fontWeight = FontWeight.Bold),
            )
            Text(
                text = stringResource(R.string.complete_your_next_daily_growth_streak),
                style = typography(TextVariant.Caption),
            )
        }
    }
}
