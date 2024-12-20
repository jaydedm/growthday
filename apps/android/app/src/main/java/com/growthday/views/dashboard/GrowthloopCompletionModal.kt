package com.growthday.views.dashboard

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.airbnb.lottie.compose.LottieAnimation
import com.airbnb.lottie.compose.LottieCompositionSpec
import com.airbnb.lottie.compose.LottieConstants
import com.airbnb.lottie.compose.rememberLottieComposition
import com.growthday.R
import com.growthday.models.state.StreakState
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.GrowthCoinIcon
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonType

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun GrowthLoopCompletionModal(
    streakState: StreakState.Data?,
    isVisible: Boolean,
    onViewLeaderboard: () -> Unit,
    onDismiss: () -> Unit,
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    if (isVisible) {
        streakState?.let {
            ModalBottomSheet(
                onDismissRequest = {
                    onDismiss()
                },
                sheetState = sheetState
            ) {
                Box(
                    modifier = Modifier.fillMaxSize(),
                ) {
                    Content(
                        streakState = streakState,
                        modifier = Modifier.align(Alignment.Center)
                    )
                    Buttons(
                        onViewLeaderboard = onViewLeaderboard,
                        onDismiss = onDismiss,
                        modifier = Modifier.align(Alignment.BottomCenter)
                    )
                }
            }
        }
    }
}

@Composable
private fun Content(
    streakState: StreakState.Data?,
    modifier: Modifier
) {
    Column(
        verticalArrangement = Arrangement.SpaceBetween,
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = modifier
            .fillMaxHeight(0.4f)
    ) {
        streakState?.let {
            FireAnimation()
            Row {
                ActiveStreakIndicator(streakState)
            }
            Row {
                Text(
                    text = stringResource(R.string.you_hit_a_day_streak, streakState.activeCount),
                    style = typography(TextVariant.Heading3)
                )
            }
            GrowthCoinChip()
        }
    }
}

@Composable
private fun FireAnimation() {
    val composition by rememberLottieComposition(LottieCompositionSpec.RawRes(R.raw.fire_streak_loop_anim))
    Row(modifier = Modifier.height(120.dp)) {
        LottieAnimation(
            composition = composition,
            iterations = LottieConstants.IterateForever,
        )
    }
}

@Composable
private fun GrowthCoinChip() {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceAround,
        modifier = Modifier
            .padding(horizontal = 6.dp, vertical = 10.dp)
            .height(35.dp)
            .width(165.dp)
            .background(
                color = MaterialTheme.colorScheme.surfaceVariant,
                shape = RoundedCornerShape(8.dp)
            )
    ) {
        GrowthCoinIcon()
        Text(
            text = "+5 Growth Coins",
            style = typography(TextVariant.Body).copy(fontWeight = FontWeight.Bold)
        )
    }
}

@Composable
private fun Buttons(
    onViewLeaderboard: () -> Unit,
    onDismiss: () -> Unit,
    modifier: Modifier
) {
    Column(
        verticalArrangement = Arrangement.spacedBy(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = modifier
            .fillMaxWidth(0.8f)
    ) {
        Button(
            modifier = Modifier.fillMaxWidth(),
            onClick = {
                onDismiss()
            },
            type = ButtonType.Primary,
        ) {
            Text(text = stringResource(R.string.continue_button_text))
        }
        Button(
            modifier = Modifier.fillMaxWidth(),
            onClick = {
                onViewLeaderboard()
            },
            type = ButtonType.Ghost,
        ) {
            Text(text = stringResource(R.string.view_leaderboard))
        }
    }
}
