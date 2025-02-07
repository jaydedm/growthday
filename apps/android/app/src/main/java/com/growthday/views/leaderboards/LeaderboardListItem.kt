package com.growthday.views.leaderboards

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun LeaderboardListItem(
    rank: Int,
    name: String,
    score: Int? = null,
    backgroundColor: Color
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(color = backgroundColor)
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier
                .height(LeaderboardItemStyles.itemHeight)
                .padding(horizontal = LeaderboardItemStyles.horizontalPadding)
                .fillMaxWidth()
        ) {
            Row {
                Text(
                    text = rank.toString(),
                    style = typography(TextVariant.Body),
                )
                Spacer(
                    modifier = Modifier
                        .padding(
                            horizontal = LeaderboardItemStyles.rankAndNameSpacing
                        )
                )
                Text(
                    text = name,
                    style = typography(TextVariant.Body),
                )
            }
            score?.let {
                Text(
                    text = score.toString(),
                    style = typography(TextVariant.Body),
                )
            }
        }
    }
}
