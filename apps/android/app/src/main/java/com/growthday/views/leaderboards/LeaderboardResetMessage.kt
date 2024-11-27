package com.growthday.views.leaderboards

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.enums.LeaderboardType
import com.growthday.screens.LocalCloseLeaderboardScreenProvider
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.views.modifiers.ButtonType

@Composable
fun LeaderboardResetMessage(
    type: LeaderboardType,
) {
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .height(500.dp)
            .fillMaxWidth()
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
            modifier = Modifier
                .align(Alignment.TopCenter)
                .padding(24.dp)
        ) {
            Icon(
                painter = painterResource(type.resetIconResId),
                contentDescription = null,
                tint = Color.Unspecified,
                modifier = Modifier.size(50.dp)
            )
            Spacer(modifier = Modifier.padding(vertical = 16.dp))
            Text(
                text = stringResource(type.resetMessageResId),
                style = typography(TextVariant.Body),
                textAlign = TextAlign.Center
            )
            if (type == LeaderboardType.STREAKS) {
                Spacer(modifier = Modifier.padding(vertical = 16.dp))
                StreakResetButton()
            }
        }
    }
}

@Composable
private fun StreakResetButton(
) {
    val closeLeaderboardScreen = LocalCloseLeaderboardScreenProvider.current
    Button(
        type = ButtonType.Primary,
        modifier = Modifier.buttonDefault(),
        onClick = {
            closeLeaderboardScreen()
        },
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(
                text = stringResource(R.string.complete_todays_tasks),
                style = typography(TextVariant.Button),
            )
            Spacer(modifier = Modifier.padding(horizontal = 5.dp))
            Icon(
                imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                contentDescription = stringResource(R.string.back_nav_content_desc)
            )
        }
    }
}

