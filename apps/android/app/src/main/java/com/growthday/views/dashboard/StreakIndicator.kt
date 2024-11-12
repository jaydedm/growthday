package com.growthday.views.dashboard

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import com.growthday.models.state.GrowthLoopState
import com.growthday.models.state.getIndicatorStatusBy
import com.growthday.styles.dailyFireDarkOrange

@Composable
fun StreakIndicator(
    dots: Int = 0,
    growthLoopState: GrowthLoopState?,
    cardId: String
) {
    val status = remember(growthLoopState) {
        growthLoopState?.getIndicatorStatusBy(cardId) ?: StreakIndicatorStatus.INCOMPLETE
    }

    Column(
        modifier = Modifier.padding(top = 8.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        StatusBubble(status)
        Spacer(modifier = Modifier.padding(3.dp))
        Dots(dots)
    }
}

@Composable
private fun StatusBubble(status: StreakIndicatorStatus) {
    val outlineColor = if (status == StreakIndicatorStatus.INCOMPLETE)
        MaterialTheme.colorScheme.background
    else {
        dailyFireDarkOrange
    }

    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .size(20.dp)
            .drawBehind {
                // Outline
                drawCircle(
                    color = outlineColor,
                    style = Stroke(width = 2f)
                )
                // Fill
                drawCircle(
                    color = dailyFireDarkOrange
                )
            },
    ) {
        if (status == StreakIndicatorStatus.COMPLETE) {
            Icon(
                imageVector = Icons.Filled.Check,
                contentDescription = null,
                modifier = Modifier
                    .size(12.dp)
                    .align(Alignment.Center),
                tint = Color.White
            )
        } else {
            val color = MaterialTheme.colorScheme.background
            Box(
                modifier = Modifier
                    .size(18.dp)
                    .drawBehind {
                        drawCircle(
                            color = color
                        )
                    }
            )
        }
    }
}

@Composable
private fun Dots(count: Int) {
    Column(
        modifier = Modifier.width(1.dp),
        verticalArrangement = Arrangement.spacedBy(6.dp)
    ) {
        repeat(count) {
            Box(
                modifier = Modifier
                    .size(width = 1.dp, height = 3.dp)
                    .background(Color.Gray)
            )
        }
    }
}


enum class StreakIndicatorStatus(val value: String) {
    ON_DECK("onDeck"),
    INCOMPLETE("inComplete"),
    COMPLETE("complete")
}
