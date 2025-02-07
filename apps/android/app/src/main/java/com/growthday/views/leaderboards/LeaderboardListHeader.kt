package com.growthday.views.leaderboards

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import com.growthday.R
import com.growthday.enums.LeaderboardType
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun LeaderboardListHeader(
    leaderboardType: LeaderboardType,
    showMonthHeader: Boolean = true
) {
    Column(modifier = Modifier.fillMaxWidth()) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier
                .fillMaxWidth()
                .background(color = MaterialTheme.colorScheme.surfaceVariant)
                .padding(horizontal = LeaderboardItemStyles.horizontalPadding)
                .height(LeaderboardItemStyles.itemHeight)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center
            ) {
                Text(
                    text = "#",
                    style = typography(TextVariant.Body),
                )
                Spacer(
                    modifier = Modifier
                        .padding(
                            horizontal = LeaderboardItemStyles.rankAndNameSpacing
                        )
                )
                Text(
                    text = stringResource(R.string.name_label),
                    style = typography(TextVariant.Body),
                )
            }

            if (showMonthHeader) {
                if (leaderboardType.isMonthSelectable) {
                    LeaderboardMonthPicker()
                } else {
                    Text(stringResource(R.string.this_month))
                }
            }
        }
        HorizontalDivider()
    }
}
