package com.growthday.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.ChevronLeft
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.zIndex
import com.growthday.models.state.ChallengeUiState
import com.growthday.styles.DeepBlue
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.HtmlTextComponent
import kotlinx.coroutines.flow.StateFlow

@Composable
fun ChallengeTasksTab(
    uiState: ChallengeUiState,
    selectedDayState: StateFlow<Int>,
    onPreviousClick: () -> Unit,
    onNextClick: () -> Unit,
    onMarkCompleteClick: (Int) -> Unit,
) {
    val dayStatusList = uiState.dayStatus
    val selectedDayIndex by selectedDayState.collectAsState()

    val selectedDayStatus = dayStatusList?.getOrNull(selectedDayIndex)
    val isDayEnabled = selectedDayStatus?.isEnabled ?: true
    val unlockMessage = when {
        uiState.challengeProgress == null -> "Join challenge to unlock"
        !isDayEnabled && uiState.challenge?.hasUnlockedMessage() != null -> uiState.challenge.hasUnlockedMessage()
        !isDayEnabled -> "Unlock after finishing the previous day"
        else -> null
    }

    Box(
        modifier = Modifier.fillMaxSize()
    ) {
        Column(
            modifier = Modifier.fillMaxSize()
        ) {
            TaskHeader(
                currentDayIndex = selectedDayIndex,
                totalDays = dayStatusList?.size ?: 0,
                onPreviousClick = onPreviousClick,
                onNextClick = onNextClick,
                isFirstDay = selectedDayIndex == 0,
                isLastDay = selectedDayIndex == (dayStatusList?.size?.minus(1) ?: 0),
                dayTitle = selectedDayStatus?.day?.title.orEmpty()
            )

            LazyColumn(
                modifier = Modifier
                    .background(MaterialTheme.colorScheme.surfaceVariant)
                    .fillMaxWidth()
                    .then(if (!isDayEnabled) Modifier.blur(16.dp) else Modifier)
            ) {
                selectedDayStatus?.day?.tasks?.forEachIndexed { index, task ->
                    item {
                        TaskItem(
                            taskIndex = index + 1,
                            taskTitle = task.title.orEmpty(),
                            taskDescription = task.description.orEmpty(),
                            isCompleted = task.completeTime != null,
                            onMarkCompleteClick = { onMarkCompleteClick(index) }
                        )
                    }
                }

                item {
                    Spacer(modifier = Modifier.height(120.dp))
                }
            }
        }

        if (!isDayEnabled) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .zIndex(1f),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = unlockMessage.orEmpty(),
                    style = typography(textVariant = TextVariant.Heading4),
                    textAlign = TextAlign.Center,
                    modifier = Modifier.padding(16.dp)
                )
            }
        }
    }
}

@Composable
fun TaskItem(
    taskIndex: Int,
    taskTitle: String,
    taskDescription: String,
    isCompleted: Boolean,
    onMarkCompleteClick: () -> Unit,
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 8.dp, horizontal = 16.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 4.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Task $taskIndex",
                style = typography(textVariant = TextVariant.Heading4),
            )

            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.clickable(enabled = !isCompleted, onClick = onMarkCompleteClick)
            ) {
                Icon(
                    imageVector = Icons.Default.Check,
                    contentDescription = "Check icon",
                    tint = DeepBlue,
                    modifier = Modifier.size(16.dp)
                )
                Text(
                    text = if (isCompleted) "Completed" else "Mark Complete",
                    color = DeepBlue,
                    style = typography(textVariant = TextVariant.ButtonSmall),
                    modifier = Modifier.padding(start = 4.dp)
                )
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = Icons.Default.CheckCircle,
                contentDescription = "Check icon",
                tint = if (isCompleted) Color(0xFF4DBD51) else MaterialTheme.colorScheme.tertiary,
                modifier = Modifier.size(20.dp)
            )

            Text(
                text = taskTitle,
                style = typography(textVariant = TextVariant.Heading6),
                modifier = Modifier.padding(start = 8.dp)
            )
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 8.dp)
                .background(
                    color = MaterialTheme.colorScheme.onPrimary,
                    shape = RoundedCornerShape(8.dp)
                )
                .border(
                    border = BorderStroke(width = 1.dp, color = MaterialTheme.colorScheme.surface),
                    shape = RoundedCornerShape(8.dp)
                )
                .padding(16.dp)
        ) {
            HtmlTextComponent(taskDescription)
        }
    }
}

@Composable
fun TaskHeader(
    currentDayIndex: Int,
    totalDays: Int,
    onPreviousClick: () -> Unit,
    onNextClick: () -> Unit,
    isFirstDay: Boolean,
    isLastDay: Boolean,
    dayTitle: String,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(MaterialTheme.colorScheme.onPrimary)
            .padding(16.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(
            imageVector = Icons.Default.ChevronLeft,
            contentDescription = "Previous Day",
            modifier = Modifier
                .size(32.dp)
                .clickable(enabled = !isFirstDay, onClick = onPreviousClick),
            tint = if (!isFirstDay) Color(0xFFFF9800) else MaterialTheme.colorScheme.tertiary
        )

        Column(
            modifier = Modifier.weight(1f),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = dayTitle,
                style = typography(textVariant = TextVariant.Heading5),
                textAlign = TextAlign.Center
            )
            Text(
                text = "${currentDayIndex + 1} of $totalDays",
                style = typography(textVariant = TextVariant.Caption),
                color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f),
                modifier = Modifier.padding(top = 6.dp)
            )
        }

        Icon(
            imageVector = Icons.Default.ChevronRight,
            contentDescription = "Next Day",
            modifier = Modifier
                .size(32.dp)
                .clickable(enabled = !isLastDay, onClick = onNextClick),
            tint = if (!isLastDay) {
                Color(0xFFFF9800)
            } else {
                MaterialTheme.colorScheme.tertiary
            }
        )
    }
}
