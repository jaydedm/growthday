package com.growthday.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material3.Button
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.ChallengeProgress
import com.growthday.R
import com.growthday.enums.OfferPlacement
import com.growthday.models.ChallengeStatsIndicator
import com.growthday.models.DayStatus
import com.growthday.models.state.ChallengeUiState
import com.growthday.styles.DayBreak
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.CustomHtmlTextComponent
import com.growthday.views.LocalPaywallProviderModel

@Composable
fun ChallengeIntroductionTab(
    uiState: ChallengeUiState,
    isUserInChallenge: Boolean,
    joinChallenge: () -> Unit,
    openDayTask: (Int) -> Unit,
) {
    val context = LocalContext.current
    val challenge = uiState.challenge
    val challengeProgress = uiState.challengeProgress
    val isChallengeLocked = challenge?.hasLockedMessage(context) != null
    val paywallProvider = LocalPaywallProviderModel.current

    LazyColumn(
        modifier = Modifier
            .padding(16.dp)
            .fillMaxSize()
    ) {
        item {
            if (challengeProgress == null) {
                Button(
                    onClick = {
                        paywallProvider.showPaywallForLockedContent(
                            placement = OfferPlacement.MASTERY,
                            validEntitlementsClickHandler = {
                                joinChallenge()
                            },
                            onComplete = { hasPurchased ->
                                if (hasPurchased) {
                                    joinChallenge()
                                }
                            }
                        )
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(text = stringResource(R.string.join_challenge_label))
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            CustomHtmlTextComponent(html = challenge?.description.orEmpty())

            challenge?.let {
                Row(
                    modifier = Modifier.fillMaxWidth()
                ) {
                    ChallengeStatsIndicator(
                        days = it.days.size,
                        joinCount = it.socialProof?.joinCount ?: 0,
                        lightColors = false
                    )
                }
                Spacer(modifier = Modifier.height(16.dp))
            }

            challengeProgress?.let {
                uiState.challenge?.days?.let { days ->
                    ProgressWithCoins(it, days.size)
                    Spacer(modifier = Modifier.height(16.dp))
                }
            }
        }

        item {
            ChallengeDaysList(
                dayStatusList = uiState.dayStatus,
                isUserInChallenge = isUserInChallenge,
                isChallengeLocked = isChallengeLocked,
                openDayTask = openDayTask
            )
        }

        item {
            // Action button space
            Spacer(modifier = Modifier.height(120.dp))
        }
    }
}

@Composable
private fun ProgressWithCoins(challengeProgress: ChallengeProgress, days: Int) {
    val totalCoinsEarned = challengeProgress.children?.sumOf { dayProgress ->
        dayProgress?.coinsEarned ?: 0
    } ?: 0
    val progress = totalCoinsEarned / days.toFloat()

    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier.fillMaxWidth()
    ) {
        LinearProgressIndicator(
            progress = { progress },
            modifier = Modifier
                .weight(1f)
                .height(8.dp)
                .clip(RoundedCornerShape(2.dp)),
            color = DayBreak,
        )

        Spacer(modifier = Modifier.width(8.dp))

        Icon(
            painter = painterResource(R.drawable.ic_coin),
            contentDescription = null,
            tint = Color.Unspecified,
            modifier = Modifier.size(14.dp)
        )

        Spacer(modifier = Modifier.width(4.dp))

        Text(
            text = "$totalCoinsEarned/$days coins",
            style = typography(textVariant = TextVariant.SubHeading2)
        )
    }
}

@Composable
private fun ChallengeDaysList(
    dayStatusList: List<DayStatus>?,
    isUserInChallenge: Boolean,
    isChallengeLocked: Boolean,
    openDayTask: (Int) -> Unit,
) {
    dayStatusList?.forEachIndexed { index, dayStatus ->
        val day = dayStatus.day
        val isDayEnabled = dayStatus.isEnabled
        val canOpenTask = isDayEnabled && isUserInChallenge && !isChallengeLocked

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 8.dp)
                .let {
                    if (canOpenTask) it.clickable { openDayTask(index) } else it
                },
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(
                text = day.title.orEmpty(),
                style = typography(textVariant = TextVariant.ButtonSmall),
                modifier = Modifier
                    .weight(1f)
                    .padding(end = 4.dp),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )

            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = "${dayStatus.completedTasks} of ${dayStatus.totalTasks}",
                    style = typography(textVariant = TextVariant.SubHeading2),
                )

                if (canOpenTask) {
                    Icon(
                        imageVector = Icons.Default.ChevronRight,
                        contentDescription = "Go to day details",
                        modifier = Modifier.size(24.dp),
                        tint = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f)
                    )
                }
            }
        }

        HorizontalDivider(
            thickness = 1.dp,
            color = MaterialTheme.colorScheme.surfaceVariant
        )
    }
}
