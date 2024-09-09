package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.api.graphql.model.ModelQuery
import com.amplifyframework.datastore.generated.model.ChallengeDayProgress
import com.amplifyframework.datastore.generated.model.ChallengeProgress
import com.amplifyframework.datastore.generated.model.SocialProof
import com.growthday.models.state.ChallengeDetails
import com.growthday.models.state.ViewAllChallengeUiState
import com.growthday.services.api.FetchStatus
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.queries.listChallengeProgressByOwnerAndEndTime
import com.growthday.services.api.queries.listChallenges
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class ViewAllChallengesViewModel : ViewModel() {

    private val _uiState = MutableStateFlow(ViewAllChallengeUiState())
    val uiState: StateFlow<ViewAllChallengeUiState> = _uiState

    init {
        loadChallenges()
    }

    private fun loadChallenges() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(status = FetchStatus.LOADING_DATA)

            val challengeDetails = async { fetchChallengesDetails() }
            val inProgressChallenges = async { fetchInProgressChallenges() }

            val combinedChallenges = mergeChallenges(
                challengeDetails = challengeDetails.await(),
                inProgressChallenges = inProgressChallenges.await()
            )

            if (combinedChallenges.isNotEmpty()) {
                _uiState.value = _uiState.value.copy(
                    activeChallenges = sortChallenges(combinedChallenges.filter { !it.isComplete }),
                    completedChallenges = sortChallenges(combinedChallenges.filter { it.isComplete }),
                    status = FetchStatus.SUCCESS
                )
            } else {
                _uiState.value = _uiState.value.copy(status = FetchStatus.ERROR)
            }
        }
    }

    private fun sortChallenges(combinedChallenges: List<ChallengeUiModel>) =
        combinedChallenges.sortedWith(compareByDescending<ChallengeUiModel> { it.isStarted }
            .thenBy { it.challenge?.startTime })

    private suspend fun fetchChallengesDetails(): List<ChallengeDetails> =
        coroutineScope {
            listChallenges(limit = 20)?.map { challenge ->
                async {
                    ChallengeDetails(
                        challenge = challenge,
                        socialProof = getSocialProof(challenge.slugId),
                        days = calculateDays(challenge),
                        totalTasks = calculateChallengeTotalTasks(challenge),
                        imageUrl = challenge.images?.firstOrNull()?.url.orEmpty()
                    )
                }
            }?.awaitAll() ?: emptyList()
        }

    private suspend fun fetchInProgressChallenges(): List<ChallengeProgress> {
        return listChallengeProgressByOwnerAndEndTime()?.items?.toList() ?: emptyList()
    }

    private fun mergeChallenges(
        challengeDetails: List<ChallengeDetails>,
        inProgressChallenges: List<ChallengeProgress>,
    ): List<ChallengeUiModel> {
        val challengeMap = challengeDetails.associateBy { it.challenge.slugId }.toMutableMap()

        val challengeUiModels = inProgressChallenges.map { inProgressChallenge ->
            val challengeWithDetails = challengeMap.remove(inProgressChallenge.entityId)

            val completedTasks = calculateCompletedTasks(inProgressChallenge.children)
            val totalTasks = calculateDailyTotalTasks(inProgressChallenge.children)

            ChallengeUiModel(
                challenge = challengeWithDetails?.challenge,
                inProgressChallenge = inProgressChallenge,
                isStarted = true,
                isComplete = inProgressChallenge.completeTime != null,
                joinCount = challengeWithDetails?.socialProof?.joinCount,
                days = challengeWithDetails?.days ?: 0,
                totalTasks = totalTasks,
                completedTasksCount = completedTasks,
                imageUrl = challengeWithDetails?.imageUrl.orEmpty()
            )
        }.toMutableList()

        challengeUiModels.addAll(
            challengeMap.values.map {
                ChallengeUiModel(
                    challenge = it.challenge,
                    inProgressChallenge = null,
                    isStarted = false,
                    isComplete = false,
                    joinCount = it.socialProof?.joinCount,
                    days = it.days,
                    totalTasks = it.totalTasks,
                    completedTasksCount = 0,
                    imageUrl = it.imageUrl
                )
            }
        )

        return challengeUiModels.sortedWith(
            compareByDescending<ChallengeUiModel> { it.isStarted }.thenBy { it.isComplete }
        )
    }

    private fun calculateDays(challenge: Challenge): Int {
        return challenge.children?.entities?.size ?: 0
    }

    private fun calculateChallengeTotalTasks(challenge: Challenge): Int {
        var totalTasks = challenge.children?.entities?.size ?: 0

        challenge.children?.entities?.forEach { childEntity ->
            val childTasks = childEntity.children?.entities?.size ?: 0
            totalTasks += childTasks
        }

        return totalTasks
    }

    private fun calculateDailyTotalTasks(dayProgressList: List<ChallengeDayProgress>?): Int {
        return dayProgressList?.sumOf { it.children?.size ?: 0 } ?: 0
    }

    private fun calculateCompletedTasks(dayProgressList: List<ChallengeDayProgress>?): Int {
        return dayProgressList?.sumOf { dayProgress ->
            dayProgress.children?.count { task -> task.completeTime != null } ?: 0
        } ?: 0
    }

    private suspend fun getSocialProof(entityId: String?): SocialProof? = entityId?.let {
        GrowthDayAPI.query(ModelQuery[SocialProof::class.java, entityId])
    }

    fun onTabSelected(tab: ChallengeTab) {
        _uiState.value = _uiState.value.copy(selectedTab = tab)
    }
}

enum class ChallengeTab {
    ACTIVE, COMPLETED
}
