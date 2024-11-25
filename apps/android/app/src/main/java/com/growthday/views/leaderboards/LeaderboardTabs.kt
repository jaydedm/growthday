package com.growthday.views.leaderboards

import androidx.compose.material.TabRow
import androidx.compose.material.TabRowDefaults.tabIndicatorOffset
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRowDefaults.SecondaryIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import com.growthday.models.state.LeaderboardType
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun LeaderboardTabs(
    selectedTab: LeaderboardType,
    onTabSelected: (LeaderboardType) -> Unit,
) {
    val options =
        listOf(
            LeaderboardType.STREAKS,
            LeaderboardType.COINS,
            LeaderboardType.AMBASSADORS
        )

    TabRow(
        selectedTabIndex = options.indexOf(selectedTab),
        backgroundColor = Color.Transparent,
        contentColor = MaterialTheme.colorScheme.onBackground,
        indicator = { tabPositions ->
            SecondaryIndicator(
                modifier = Modifier.tabIndicatorOffset(tabPositions[options.indexOf(selectedTab)]),
                color = MaterialTheme.colorScheme.primary
            )
        },
    ) {
        options.forEachIndexed { index, tab ->
            Tab(
                selected = index == options.indexOf(selectedTab),
                selectedContentColor = MaterialTheme.colorScheme.onBackground,
                unselectedContentColor = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.60f),
                onClick = { onTabSelected(tab) },
                text = {
                    Text(
                        text = stringResource(tab.titleResId),
                        style = typography(TextVariant.Heading5)
                    )
                }
            )
        }
    }
}
