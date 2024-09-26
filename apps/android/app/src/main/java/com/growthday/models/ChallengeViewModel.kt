package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.api.graphql.model.ModelQuery
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.ChallengeDayProgress
import com.amplifyframework.datastore.generated.model.ChallengeProgress
import com.amplifyframework.datastore.generated.model.ChallengeTaskProgress
import com.amplifyframework.datastore.generated.model.SocialProof
import com.growthday.models.state.ChallengeUiState
import com.growthday.services.api.FetchStatus
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.requests.createChallengeProgress
import com.growthday.services.api.requests.getChallenge
import com.growthday.services.api.requests.listChallengeProgressByOwnerAndEndTime
import com.growthday.services.api.requests.updateChallengeProgress
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.time.OffsetDateTime
import java.time.format.DateTimeFormatter
import java.time.temporal.ChronoUnit
import java.util.UUID

class ChallengeViewModel : ViewModel() {

    private val _uiState = MutableStateFlow(ChallengeUiState(status = FetchStatus.LOADING_DATA))
    val uiState: StateFlow<ChallengeUiState> = _uiState

    private val _selectedDayState = MutableStateFlow(0)
    val selectedDayState: StateFlow<Int> = _selectedDayState

    private val _showCoinsSnackbarState = MutableStateFlow(false)
    val showCoinsSnackbarState: StateFlow<Boolean> = _showCoinsSnackbarState

    fun loadChallenge(challengeId: String) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(status = FetchStatus.LOADING_DATA)

            val challenge = getChallenge(challengeId)
            val challengeProgress = loadChallengeProgress(challengeId)
            val socialProof = getSocialProof(challengeId)

            if (challenge != null) {
                _uiState.value = _uiState.value.copy(
                    challenge = challenge,
                    challengeProgress = challengeProgress,
                    status = FetchStatus.SUCCESS,
                    joinCount = socialProof?.joinCount,
                    dayStatus = calculateDayStatus(challenge, challengeProgress)
                )
            } else {
                _uiState.value = _uiState.value.copy(status = FetchStatus.ERROR)
            }
        }
    }

    private suspend fun getSocialProof(challengeId: String): SocialProof? {
        return GrowthDayAPI.query(ModelQuery.get(SocialProof::class.java, challengeId))
    }

    private suspend fun loadChallengeProgress(challengeId: String): ChallengeProgress? {
        val progressList = listChallengeProgressByOwnerAndEndTime()
        return progressList?.items?.firstOrNull { it.entityId == challengeId }
    }

    fun joinChallenge() {
        viewModelScope.launch {
            val challenge = _uiState.value.challenge ?: return@launch

            val startTime = if (challenge.isEvergreen) {
                OffsetDateTime.now().truncatedTo(ChronoUnit.DAYS)
            } else {
                challenge.startTime?.let {
                    OffsetDateTime.parse(it.format(), DateTimeFormatter.ISO_OFFSET_DATE_TIME)
                }
            } ?: return@launch

            val endTime = startTime.plusDays(challenge.days.size.toLong())

            val children = challenge.days.mapIndexed { index, day ->
                val tasks = day.children?.entities?.map { task ->
                    ChallengeTaskProgress.builder()
                        .id(UUID.randomUUID().toString())
                        .entityId(task.slugId)
                        .build()
                }

                ChallengeDayProgress.builder()
                    .id(UUID.randomUUID().toString())
                    .startTime(Temporal.DateTime(startTime.plusDays(index.toLong()).toString()))
                    .entityId(day.slugId)
                    .coinsEarned(0)
                    .children(tasks)
                    .build()
            }

            val user = AuthSessionModel.getUser()
            val newProgress = ChallengeProgress.builder()
                .entityId(challenge.slugId)
                .startTime(Temporal.DateTime(startTime.toString()))
                .endTime(Temporal.DateTime(endTime.toString()))
                .coinsEarned(0)
                .children(children)
                .owner(user.userId)
                .build()

            val status = createChallengeProgress(newProgress)?.let {
                FetchStatus.SUCCESS
            } ?: run {
                FetchStatus.ERROR
            }

            _uiState.value = _uiState.value.copy(
                challengeProgress = newProgress,
                dayStatus = calculateDayStatus(challenge, newProgress),
                status = status
            )
        }
    }

    private fun calculateDayStatus(
        challenge: Challenge?,
        challengeProgress: ChallengeProgress?,
    ): List<DayStatus> {
        if (challenge == null) return emptyList()
        val dayStatusList = mutableListOf<DayStatus>()

        val isUserInChallenge = challengeProgress != null
        var lastCompletedDayIndex = -1
        var lastCompletedDayTime: OffsetDateTime? = null

        if (isUserInChallenge) {
            challengeProgress?.children?.forEachIndexed { index, dayProgress ->
                val allTasksCompleted = dayProgress.children?.isNotEmpty() == true &&
                    dayProgress.children.all { it.completeTime != null }

                if (allTasksCompleted) {
                    lastCompletedDayIndex = index
                    lastCompletedDayTime = OffsetDateTime.parse(dayProgress.completeTime?.format())
                }
            }
        }

        val now = OffsetDateTime.now()

        challenge.days.forEachIndexed { index, day ->
            val dayProgress = challengeProgress?.children?.firstOrNull { it.entityId == day.slugId }

            val updatedTasks = day.tasks.map { task ->
                val taskProgress = dayProgress?.children?.firstOrNull { it.entityId == task.slugId }
                task.copy(completeTime = taskProgress?.completeTime)
            }

            val completedTasks = updatedTasks.count { it.completeTime != null }
            val totalTasks = updatedTasks.size

            val unlockTime = lastCompletedDayTime?.plusDays(1)?.truncatedTo(ChronoUnit.DAYS)
            val remainingHours = unlockTime?.let { now.until(it, ChronoUnit.HOURS) } ?: 0
            val remainingMinutes = unlockTime?.let { now.until(it, ChronoUnit.MINUTES) % 60 } ?: 0

            val hourText = if (remainingHours == 1L) "hour" else "hours"
            val minuteText = if (remainingMinutes == 1L) "minute" else "minutes"

            val unlockMessage =
                if (index == lastCompletedDayIndex + 1 && (remainingHours > 0 || remainingMinutes > 0)) {
                    "Unlock in $remainingHours $hourText $remainingMinutes $minuteText"
                } else {
                    null
                }

            val isDayEnabled = when {
                index == lastCompletedDayIndex + 1 && (remainingHours <= 0L && remainingMinutes <= 0L) -> {
                    true
                }

                index <= lastCompletedDayIndex -> {
                    true
                }

                else -> {
                    false
                }
            }

            dayStatusList.add(
                DayStatus(
                    day = day.copy(children = ChallengeTasksRelationship(entities = updatedTasks)),
                    isEnabled = isDayEnabled,
                    totalTasks = totalTasks,
                    completedTasks = completedTasks,
                    nextDayRestrictionMessage = unlockMessage
                )
            )
        }

        return dayStatusList
    }

    fun completeChallengeTask(dayId: String, taskId: String) {
        viewModelScope.launch {
            val challenge = _uiState.value.challenge ?: return@launch
            val currentProgress = _uiState.value.challengeProgress ?: return@launch
            val currentTime = Temporal.DateTime(OffsetDateTime.now().toString())

            val dayIndex =
                currentProgress.children?.indexOfFirst { it?.entityId == dayId } ?: return@launch
            var day = currentProgress.children?.getOrNull(dayIndex) ?: return@launch
            val taskIndex = day.children?.indexOfFirst { it?.entityId == taskId } ?: return@launch
            var task = day.children?.getOrNull(taskIndex) ?: return@launch

            task = task.copyOfBuilder()
                .completeTime(currentTime)
                .build()

            val updatedTasks = day.children?.mapIndexed { index, currentTask ->
                if (index == taskIndex) task else currentTask
            }

            val allTasksCompleted = updatedTasks?.all { it.completeTime != null } == true
            day = day.copyOfBuilder()
                .children(updatedTasks)
                .completeTime(if (allTasksCompleted) currentTime else day.completeTime)
                .coinsEarned(if (allTasksCompleted && day.coinsEarned == 0) 1 else day.coinsEarned)
                .build()

            val updatedProgressCoins = if (allTasksCompleted && day.coinsEarned == 0) {
                currentProgress.coinsEarned?.plus(1) ?: 1
            } else {
                currentProgress.coinsEarned ?: 0
            }

            val updatedDays = currentProgress.children?.mapIndexed { index, currentDay ->
                if (index == dayIndex) day else currentDay
            }

            val allDaysCompleted = updatedDays?.all { it?.completeTime != null } == true

            val updatedProgress = currentProgress.copyOfBuilder()
                .children(updatedDays)
                .completeTime(if (allDaysCompleted) currentTime else currentProgress.completeTime)
                .coinsEarned(updatedProgressCoins)
                .owner(null)
                .build()

            updateChallengeProgress(updatedProgress)?.let { newProgress ->
                _uiState.value = _uiState.value.copy(
                    challengeProgress = newProgress,
                    dayStatus = calculateDayStatus(challenge, newProgress),
                    status = FetchStatus.SUCCESS
                )

                if (allTasksCompleted) {
                    showCoinSnackbar()
                }
            } ?: run {
                _uiState.value = _uiState.value.copy(
                    challengeProgress = currentProgress,
                    dayStatus = calculateDayStatus(challenge, currentProgress),
                    status = FetchStatus.ERROR
                )
            }
        }
    }

    private fun showCoinSnackbar() {
        _showCoinsSnackbarState.update { true }
    }

    fun onClearCoinSnackbar() {
        _showCoinsSnackbarState.update { false }
    }

    fun selectTab(tab: ChallengeTab) {
        _uiState.value = _uiState.value.copy(selectedTab = tab)
    }

    fun selectDayAndTasksTab(dayIndex: Int) {
        _selectedDayState.value = dayIndex
        selectTab(ChallengeTab.TASKS)
    }

    fun selectPreviousDay() {
        _selectedDayState.value = (_selectedDayState.value - 1).coerceAtLeast(0)
    }

    fun selectNextDay() {
        _selectedDayState.value = (_selectedDayState.value + 1)
            .coerceAtMost(uiState.value.dayStatus?.size?.minus(1) ?: 0)
    }

    enum class ChallengeTab {
        INTRODUCTION,
        TASKS
    }
}
