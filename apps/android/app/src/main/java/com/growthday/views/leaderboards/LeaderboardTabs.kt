package com.growthday.views.leaderboards

import androidx.compose.foundation.layout.size
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.TabRowDefaults.SecondaryIndicator
import androidx.compose.material3.TabRowDefaults.tabIndicatorOffset
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.growthday.enums.LeaderboardType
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
        containerColor = Color.Transparent,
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
                        style = typography(TextVariant.Heading6),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                },
                icon = {
                    Icon(
                        painter = painterResource(tab.tabIconResId),
                        contentDescription = stringResource(tab.titleResId),
                        tint = Color.Unspecified,
                        modifier = Modifier.size(18.dp)
                    )
                }
            )
        }
    }
}
