@file:OptIn(ExperimentalFoundationApi::class)

package com.growthday.screens

import androidx.compose.animation.core.exponentialDecay
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.AnchoredDraggableState
import androidx.compose.foundation.gestures.DraggableAnchors
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.anchoredDraggable
import androidx.compose.foundation.gestures.animateTo
import androidx.compose.foundation.gestures.snapTo
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonColors
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.growthday.R
import com.growthday.models.AssessmentPrompt
import com.growthday.models.LifescoreType
import com.growthday.models.LifescoresViewModel
import com.growthday.navigation.LocalLifescoreNavController
import com.growthday.navigation.LocalLifescoreViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun LifescoreAssessmentScreen(
    frequencyFromDeeplink: String? = null
) {
    val coroutineScope = rememberCoroutineScope()
    val viewModel = LocalLifescoreViewModel.current
    val navController = LocalLifescoreNavController.current
    val density = LocalDensity.current
    val configuration = LocalConfiguration.current

    val questions by viewModel.currentPrompts.collectAsState()
    val currentQuestionIndex by viewModel.currentAssessmentQuestionIndex.collectAsState()
    val currentScores by viewModel.assessmentScores.collectAsState()
    var lifescoreType = viewModel.lifescoreType.collectAsState()
    val assessmentScores by viewModel.assessmentScores.collectAsState()

    val currentQuestion = remember(questions, currentQuestionIndex) {
        questions[currentQuestionIndex]
    }

    val lifescoreCreating by remember { mutableStateOf(false) }

    val currentScore = currentScores[currentQuestion]

    val screenWidthDp = configuration.screenWidthDp.dp
    val screenWidthPx = with(density) { screenWidthDp.toPx() }

    val boldFontSize = if (screenWidthDp <= 360.dp) 20.sp else 28.sp
    val fontSize = if (screenWidthDp <= 360.dp) 12.sp else 20.sp

    val anchors = remember(screenWidthPx) {
        DraggableAnchors {
            DragPosition.START at -screenWidthPx
            DragPosition.CENTER at 0f
            DragPosition.END at screenWidthPx
        }
    }

    val state = remember(screenWidthPx) {
        AnchoredDraggableState(
            anchors = anchors,
            initialValue = DragPosition.CENTER,
            positionalThreshold = { distance: Float -> distance * 0.3f },
            velocityThreshold = { with(density) { 150.dp.toPx() } },
            snapAnimationSpec = tween(),
            decayAnimationSpec = exponentialDecay(),
        )
    }

    LaunchedEffect(state.currentValue, currentQuestion, currentScores) {
        if (state.currentValue == DragPosition.END && currentQuestionIndex > 0) {
            viewModel.setAssessmentQuestionIndex(currentQuestionIndex - 1)
        }

        if (currentScore != null && state.currentValue == DragPosition.START && currentQuestionIndex < (questions.size) - 1) {
            viewModel.setAssessmentQuestionIndex(currentQuestionIndex + 1)
        }

        coroutineScope.launch {
            state.snapTo(DragPosition.CENTER)
        }
    }

    LaunchedEffect(frequencyFromDeeplink) {
        viewModel.setLifescoreType(
            if (frequencyFromDeeplink == "daily") {
                LifescoreType.DAILY
            } else {
                LifescoreType.WHOLE_LIFE
            }
        )
    }

    DisposableEffect(Unit) {
        onDispose {
            viewModel.resetAssessmentState()
        }
    }

    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier.fillMaxSize()
    ) {
        Column(
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier
                .fillMaxSize()
                .offset {
                    IntOffset(
                        x = state
                            .requireOffset()
                            .roundToInt(),
                        y = 0
                    )
                }
                .anchoredDraggable(
                    state = state,
                    Orientation.Horizontal,
                    enabled = currentScore != null
                )
        ) {
            StepTracker(
                currentQuestionIndex = currentQuestionIndex,
                assessmentScores = assessmentScores,
                lifescoreType = lifescoreType.value,
                modifier = Modifier
                    .padding(vertical = 16.dp)
                    .weight(0.2f)
            )

            if (currentQuestion != null) {
                Column(
                    verticalArrangement = Arrangement.Center,
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.weight(0.6f)
                ) {
                    Icon(
                        painter = painterResource(id = currentQuestion.icon),
                        contentDescription = "${currentQuestion.displayName} icon",
                        modifier = Modifier.padding(bottom = 16.dp)
                    )
                    Text(
                        text = currentQuestion.displayName,
                        fontWeight = FontWeight.Bold,
                        fontSize = boldFontSize
                    )
                    Text(
                        text = stringResource(currentQuestion.questionId),
                        textAlign = TextAlign.Center,
                        color = Color.Gray,
                        fontSize = fontSize,
                        lineHeight = if (screenWidthDp <= 360.dp) 16.sp else 26.sp,
                        modifier = Modifier.padding(vertical = 16.dp, horizontal = 40.dp)
                    )
                }

                if (!lifescoreCreating) {
                    ButtonGroup(
                        lifescoreType = lifescoreType.value,
                        currentScore = currentScore,
                        enabled = !lifescoreCreating,
                        onClick = { score ->
                            onScoringLifescore(
                                score = score,
                                currentScore = currentScore,
                                viewModel = viewModel,
                                currentQuestion = currentQuestion,
                                lifescoreType = lifescoreType.value,
                                navController = navController,
                                coroutineScope = coroutineScope,
                                state = state
                            )
                        },
                        modifier = Modifier.weight(0.2f)
                    )
                } else {
                    CircularProgressIndicator(
                        modifier = Modifier
                            .width(64.dp)
                            .weight(0.3f)
                            .padding(vertical = 16.dp),
                        color = MaterialTheme.colorScheme.secondary,
                        trackColor = MaterialTheme.colorScheme.surfaceVariant,
                    )
                }
            }

            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Bottom,
                modifier = Modifier
                    .weight(0.2f)
                    .padding(bottom = 24.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        text = "Low",
                        fontSize = fontSize,
                    )
                    Image(
                        painter = painterResource(id = R.drawable.double_arrow),
                        contentDescription = "Low to high icon",
                        modifier = Modifier
                            .scale(1.5f)
                            .padding(horizontal = 16.dp)
                    )
                    Text(
                        text = "High",
                        fontSize = fontSize,
                    )
                }
            }
        }
    }
}

private fun onScoringLifescore(
    score: Int,
    currentScore: Int?,
    viewModel: LifescoresViewModel,
    currentQuestion: AssessmentPrompt,
    lifescoreType: LifescoreType,
    navController: NavController,
    coroutineScope: CoroutineScope,
    state: AnchoredDraggableState<DragPosition>,
) {
    coroutineScope.launch {
        if (currentScore == null) {
            viewModel.updateAssessmentScores(currentQuestion, score)

            if (viewModel.currentAssessmentQuestionIndex.value < viewModel.currentPrompts.value.size - 1) {
                viewModel.setAssessmentQuestionIndex(viewModel.currentAssessmentQuestionIndex.value + 1)
                state.animateTo(DragPosition.START)
            } else {
                val onSuccessfulCreate = {
                    navController.navigate("lifescores_landing")
                }

                if (lifescoreType == LifescoreType.DAILY) {
                    viewModel.createDailyLifescore(onSuccessfulCreate)
                } else {
                    viewModel.createWholeLifeLifescore(onSuccessfulCreate)
                }
            }
        }
    }
}

@Composable
fun StepTracker(
    currentQuestionIndex: Int,
    assessmentScores: Map<AssessmentPrompt, Int>,
    lifescoreType: LifescoreType,
    modifier: Modifier,
) {
    val prompts = if (lifescoreType == LifescoreType.DAILY) {
        AssessmentPrompt.dailyPrompts
    } else {
        AssessmentPrompt.wholeLifePrompts
    }

    Row(modifier = modifier) {
        (1..10).forEach { number ->
            val currentScore = assessmentScores[prompts[number - 1]]

            Box(
                modifier = Modifier
                    .clip(CircleShape)
                    .width(12.dp)
                    .height(12.dp)
                    .border(
                        width = if (currentQuestionIndex + 1 == number) {
                            1.dp
                        } else {
                            0.dp
                        },
                        color = MaterialTheme.colorScheme.primary,
                        shape = CircleShape
                    )
                    .background(
                        if (currentScore != null) {
                            MaterialTheme.colorScheme.secondary
                        } else {
                            MaterialTheme.colorScheme.tertiary
                        }
                    )
            )

            if (number != 10) {
                Spacer(modifier = Modifier.width(12.dp))
            }
        }
    }
}

@Composable
fun ButtonGroup(
    lifescoreType: LifescoreType,
    onClick: (score: Int) -> Unit,
    enabled: Boolean,
    modifier: Modifier,
    currentScore: Int?,
) {
    Box(modifier = modifier) {
        Column {
            Row {
                (1..5).forEach { score ->
                    val isSelected = score == currentScore
                    ScoreButton(
                        onClick = onClick,
                        score = score,
                        isSelected = isSelected,
                        enabled = enabled
                    )
                    if (score != 5) {
                        Spacer(modifier = Modifier.width(12.dp))
                    }
                }
            }

            if (lifescoreType == LifescoreType.WHOLE_LIFE) {
                Row(
                    modifier = Modifier.padding(top = 8.dp)
                ) {
                    (6..10).forEach { score ->

                        val isSelected = score == currentScore
                        ScoreButton(
                            onClick = onClick,
                            score = score,
                            isSelected = isSelected,
                            enabled = enabled
                        )
                        if (score != 10) {
                            Spacer(modifier = Modifier.width(12.dp))
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ScoreButton(
    onClick: (score: Int) -> Unit,
    score: Int,
    isSelected: Boolean,
    enabled: Boolean,
) {
    val configuration = LocalConfiguration.current
    val screenWidth = configuration.screenWidthDp.dp

    val buttonSize = when {
        screenWidth <= 360.dp -> 37.5.dp
        else -> 50.dp
    }

    val scoreFontSize = when {
        screenWidth <= 360.dp -> 15.sp
        else -> 20.sp
    }

    Button(
        shape = CircleShape,
        onClick = { onClick(score) },
        contentPadding = PaddingValues(0.dp),
        enabled = enabled,
        border = BorderStroke(
            color = Color.Gray,
            width = 1.dp
        ),
        colors = ButtonColors(
            contentColor = Color.Black,
            containerColor = if (isSelected) Color.Gray else Color.White,
            disabledContainerColor = Color.Gray,
            disabledContentColor = Color.Black
        ),
        modifier = Modifier
            .width(buttonSize)
            .height(buttonSize)
    ) {
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier.fillMaxSize()
        ) {
            Text(
                text = "$score",
                fontSize = scoreFontSize
            )
        }
    }
}

enum class DragPosition {
    START,
    CENTER,
    END
}
