package com.growthday.views.dashboard

import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.growthday.models.state.DashboardCardItemState
import com.growthday.models.state.GrowthLoopState
import com.growthday.models.state.getIndicatorStatusBy
import com.growthday.views.SkeletonView
import com.growthday.views.player.DailyFirePlayer

@Composable
fun DailyFireCard(
    cardState: DashboardCardItemState,
    growthLoopState: GrowthLoopState?,
    autoplay: Boolean = false
) {
    Row(modifier = Modifier.padding(horizontal = 16.dp)) {
        when (cardState) {
            is DashboardCardItemState.Data -> {

                val status = remember(growthLoopState) {
                    growthLoopState?.getIndicatorStatusBy(cardState.id)
                        ?: StreakIndicatorStatus.INCOMPLETE
                }

                cardState.entity?.let {
                    StreakIndicator(
                        dots = 19,
                        status = status
                    )
                    Spacer(modifier = Modifier.padding(horizontal = 4.dp))
                    DailyFirePlayer(
                        dailyFire = it,
                        autoplay = autoplay
                    )
                }
            }

            is DashboardCardItemState.Loading -> {
                SkeletonView(
                    color = Color.Gray.copy(alpha = 0.4f),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(200.dp)
                        .clip(RoundedCornerShape(10.dp))
                )
            }

            else -> {}
        }
    }
}
