package com.growthday.models

import android.util.Log
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.api.ApiException
import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.DailyLifescore
import com.amplifyframework.datastore.generated.model.GrowthCoinTransaction
import com.amplifyframework.datastore.generated.model.GrowthCoinTransactionSource
import com.amplifyframework.datastore.generated.model.GrowthCoinTransactionSourceEvent
import com.amplifyframework.datastore.generated.model.MonthlyLifescore
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.R
import com.growthday.extensions.getScorePercentages
import com.growthday.extensions.scoreMap
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.LifeScoresEvent
import com.growthday.services.analytics.LifeScoresEventType
import com.growthday.services.api.FetchStatus
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.queries.Recommendation
import com.growthday.services.api.queries.getLastNDaysDailyLifescores
import com.growthday.services.api.queries.getLastNMonthsWholeLifeLifescores
import com.growthday.services.api.queries.getLifeScoreRecommendations
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.format.DateTimeFormatter
import kotlin.math.roundToInt

class LifescoresViewModel : ViewModel() {

    private var _growthCoinTransactionModel = GrowthCoinTransactionModel()
    val growthCoin = MutableStateFlow<GrowthCoinTransaction?>(null)
    fun resetGrowthCoin() {
        growthCoin.value = null
    }

    val topPicks = MutableLiveData(emptyList<Recommendation>())
    val topPicksFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)

    fun fetchRecommendations() {
        viewModelScope.launch {
            getLifeScoreRecommendations()?.let {
                when {
                    it.items.isEmpty() -> {
                        topPicksFetchStatus.postValue(FetchStatus.NO_RESULTS)
                    }

                    else -> {
                        topPicks.postValue(it.items.map { item ->
                            Recommendation(
                                item = item,
                                recommendationId = it.recommendationId
                            )
                        })
                        topPicksFetchStatus.postValue(FetchStatus.SUCCESS)
                    }
                }
            } ?: topPicksFetchStatus.postValue(FetchStatus.ERROR)
        }
    }

    private val _assessmentScores = MutableStateFlow<Map<AssessmentPrompt, Int>>(emptyMap())
    val assessmentScores: StateFlow<Map<AssessmentPrompt, Int>> = _assessmentScores
    fun updateAssessmentScores(metric: AssessmentPrompt, score: Int) {
        _assessmentScores.value = _assessmentScores.value.toMutableMap().apply {
            this[metric] = score
        }
    }

    private val _currentAssessmentQuestionIndex = MutableStateFlow(0)
    val currentAssessmentQuestionIndex: StateFlow<Int> = _currentAssessmentQuestionIndex
    fun setAssessmentQuestionIndex(currentQuestionIndex: Int) {
        _currentAssessmentQuestionIndex.value = currentQuestionIndex
    }

    private val _lifescoreType = MutableStateFlow(LifescoreType.DAILY)
    val lifescoreType: StateFlow<LifescoreType> = _lifescoreType
    fun setLifescoreType(lifescoreType: LifescoreType) {
        _lifescoreType.value = lifescoreType
    }

    val currentPrompts = lifescoreType.map {
        if (it == LifescoreType.DAILY) {
            AssessmentPrompt.dailyPrompts
        } else {
            AssessmentPrompt.wholeLifePrompts
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(), AssessmentPrompt.dailyPrompts)

    private val _dailyLifescores = MutableStateFlow<List<DailyLifescore>>(emptyList())
    val dailyLifescores: StateFlow<List<DailyLifescore>> = _dailyLifescores
    fun getDailyLifescores(nDaysInThePast: Long): Unit {
        viewModelScope.launch {
            try {
                _lifescoreLoading.value = true
                val userId = AuthSessionModel.getUser().userId
                val dailyLifescores = getLastNDaysDailyLifescores(
                    ownerId = "$userId::$userId",
                    nDays = nDaysInThePast
                )
                _dailyLifescores.value = dailyLifescores
            } catch (e: ApiException) {
                Log.e("DailyLifescoreReadError", "Create failed", e)
            } finally {
                _lifescoreLoading.value = false
            }
        }
    }

    fun createDailyLifescore(
        onCreateSuccessfull: () -> Unit,
        parentId: String? = null,
    ) {

        val MAX_DAILY_SCORE = 50f
        val averageScorePercentage = (assessmentScores.value.values.reduce { acc, score ->
            acc + score
        } / MAX_DAILY_SCORE) * 100f
        val currentDateTime = Instant.now().toString()

        val lifescoreBuilder = DailyLifescore.builder()
            .clarityScore(assessmentScores.value[AssessmentPrompt.CLARITY])
            .energyScore(assessmentScores.value[AssessmentPrompt.ENERGY])
            .necessityScore(assessmentScores.value[AssessmentPrompt.NECESSITY])
            .productivityScore(assessmentScores.value[AssessmentPrompt.PRODUCTIVITY])
            .influenceScore(assessmentScores.value[AssessmentPrompt.INFLUENCE])
            .courageScore(assessmentScores.value[AssessmentPrompt.COURAGE])
            .movementScore(assessmentScores.value[AssessmentPrompt.MOVEMENT])
            .moodScore(assessmentScores.value[AssessmentPrompt.MOOD])
            .sleepScore(assessmentScores.value[AssessmentPrompt.SLEEP])
            .nutritionScore(assessmentScores.value[AssessmentPrompt.NUTRITION])
            .averageScorePercentage(averageScorePercentage.roundToInt())
            .createdAt(Temporal.DateTime(currentDateTime))

        parentId?.let {
            lifescoreBuilder.parentId(it)
        }

        val dailyLifescore = lifescoreBuilder.build()

        val req = (ModelMutation.create(dailyLifescore) as AppSyncGraphQLRequest).newBuilder()
            .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
            .build<DailyLifescore>()

        viewModelScope.launch {
            try {
                GrowthDayAPI.mutate(req)?.let {

                    _dailyLifescores.update {
                        it + dailyLifescore
                    }

                    onCreateSuccessfull()
                    val coinTransaction = _growthCoinTransactionModel.createGrowthCoinTransaction(
                        coinsAdded = 1,
                        source = GrowthCoinTransactionSource.LIFESCORE,
                        sourceEvent = GrowthCoinTransactionSourceEvent.DAILY_LIFESCORE_ASSESSMENT_COMPLETED,
                        shouldNotAddCoinsCallback = shouldNotAddCoinsCallback
                    )

                    if (coinTransaction != null) {
                        growthCoin.value = coinTransaction
                    }
                }
                AnalyticsService.track(
                    LifeScoresEvent(
                        type = LifeScoresEventType.COMPLETED,
                        scoreType = LifescoreType.DAILY,
                        averagePercentage = averageScorePercentage.roundToInt(),
                        scoreMap = dailyLifescore.scoreMap()
                    )
                )
            } catch (error: ApiException) {
                Log.e("DailyLifescoreCreateError", "Create failed", error)
            }
        }
    }

    private val _wholeLifeLifescores = MutableStateFlow<List<MonthlyLifescore>>(emptyList())
    val wholeLifeLifescores: StateFlow<List<MonthlyLifescore>> = _wholeLifeLifescores
    fun getWholeLifeLifescores(nDaysInThePast: Long) {
        viewModelScope.launch {
            try {
                _lifescoreLoading.value = true
                val userId = AuthSessionModel.getUser().userId
                val wholeLifeLifescores = getLastNMonthsWholeLifeLifescores(
                    ownerId = "$userId::$userId",
                    nDays = nDaysInThePast
                )
                _wholeLifeLifescores.value = wholeLifeLifescores
            } catch (e: ApiException) {
                Log.e("WholeLifeLifescoreReadError", "Create failed", e)
            } finally {
                _lifescoreLoading.value = false
            }
        }
    }

    fun createWholeLifeLifescore(onCreateSuccessfull: () -> Unit) {

        val MAX_WHOLE_LIFE_LIFESCORE = 100f
        val averageScorePercentage = (assessmentScores.value.values.reduce { acc, score ->
            acc + score
        } / MAX_WHOLE_LIFE_LIFESCORE) * 100f
        val currentDateTime = Instant.now().toString()

        val wholeLifeLifescore = MonthlyLifescore.builder()
            .healthScore(assessmentScores.value[AssessmentPrompt.HEALTH])
            .mentalAndEmotionalScore(
                assessmentScores.value[AssessmentPrompt.MENTAL_AND_EMOTIONAL]
            )
            .partnerAndLoveScore(
                assessmentScores.value[AssessmentPrompt.PARTNER_AND_LOVE]
            )
            .familyScore(assessmentScores.value[AssessmentPrompt.FAMILY])
            .friendScore(assessmentScores.value[AssessmentPrompt.FRIENDS])
            .missionScore(assessmentScores.value[AssessmentPrompt.MISSION])
            .experienceScore(
                assessmentScores.value[AssessmentPrompt.EXPERIENCE]
            )
            .spiritScore(assessmentScores.value[AssessmentPrompt.SPIRIT])
            .financeScore(assessmentScores.value[AssessmentPrompt.FINANCE])
            .learningScore(assessmentScores.value[AssessmentPrompt.LEARNING])
            .averageScorePercentage(averageScorePercentage.roundToInt())
            .createdAt(Temporal.DateTime(currentDateTime))
            .build()

        val req = (ModelMutation.create(wholeLifeLifescore) as AppSyncGraphQLRequest).newBuilder()
            .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
            .build<MonthlyLifescore>()

        viewModelScope.launch {
            try {
                val response = Amplify.API.mutate(req)
                if (response.errors.isEmpty()) {
                    onCreateSuccessfull()

                    val coinTransaction = _growthCoinTransactionModel.createGrowthCoinTransaction(
                        coinsAdded = 1,
                        source = GrowthCoinTransactionSource.LIFESCORE,
                        sourceEvent = GrowthCoinTransactionSourceEvent.WHOLE_LIFE_LIFESCORE_ASSESSMENT_COMPLETED,
                        shouldNotAddCoinsCallback = shouldNotAddCoinsCallback
                    )

                    if (coinTransaction != null) {
                        growthCoin.value = coinTransaction
                    }
                } else {
                    Log.e("WholeLifeLifescoreCreateError", response.errors.toString())
                }
                AnalyticsService.track(
                    LifeScoresEvent(
                        type = LifeScoresEventType.COMPLETED,
                        scoreType = LifescoreType.WHOLE_LIFE,
                        averagePercentage = averageScorePercentage.roundToInt(),
                        scoreMap = wholeLifeLifescore.scoreMap()
                    )
                )
            } catch (error: ApiException) {
                Log.e("WholeLifeLifescoreCreateError", "Create failed", error)
            }
        }
    }

    private val shouldNotAddCoinsCallback: ShouldNotAddCoinsCallback =
        { _, _, mostRecentTransactionBySource ->
            if (mostRecentTransactionBySource != null) {
                val formatter = DateTimeFormatter.ISO_DATE_TIME
                val mostRecentTransactionCreatedAt = LocalDateTime.parse(
                    mostRecentTransactionBySource.createdAt.toString(),
                    formatter
                )
                LocalDate.now().isEqual(mostRecentTransactionCreatedAt.toLocalDate())
            } else {
                false
            }
        }

    private val _timeRangeFilter = MutableStateFlow(LifescoreTimeRange.THIRTY_DAYS)
    val timeRangeFilter: StateFlow<LifescoreTimeRange> = _timeRangeFilter
    fun setTimeRangeFilter(timeRange: LifescoreTimeRange) {
        _timeRangeFilter.value = timeRange
    }

    private val _lifescoreMetricFilter = MutableStateFlow(
        AssessmentPrompt.ALL
    )

    val lifescoreMetricFilter: StateFlow<AssessmentPrompt> = _lifescoreMetricFilter

    fun setLifescoreMetricFilter(filter: AssessmentPrompt) {
        _lifescoreMetricFilter.value = filter
    }

    private val _lifescoreLoading = MutableStateFlow(false)
    val lifescoreLoading: StateFlow<Boolean> = _lifescoreLoading

    fun resetAssessmentState() {
        _assessmentScores.value = emptyMap()
        _currentAssessmentQuestionIndex.value = 0
    }
}

data class LifescoreMetricFilter(
    val filterLabel: String,
    val filterDbField: String
)

enum class LifescoreType(
    val value: Int,
    val displayName: String,
    val shortName: String
) {
    DAILY(0, "Daily Habit Score", "daily"),
    WHOLE_LIFE(1, "Whole Life Score", "monthly")
}

enum class LifescoreTimeRange(val displayName: String, val daysInt: Int) {
    SEVEN_DAYS("7 Days", 7),
    THIRTY_DAYS("30 Days", 30),
    THREE_MONTHS("3 Months", 3 * 30),
    SIX_MONTHS("6 Months", 6 * 30),
    TWELVE_MONTHS("12 Months", 12 * 30),
}

sealed class Lifescore {
    abstract fun getScore(metric: AssessmentPrompt): Int

    data class Daily(val dailyLifescore: DailyLifescore) : Lifescore() {
        override fun getScore(metric: AssessmentPrompt): Int {
            return dailyLifescore.getScorePercentages()[metric] ?: 0
        }
    }

    data class WholeLife(val wholeLifeLifescore: MonthlyLifescore) : Lifescore() {
        override fun getScore(metric: AssessmentPrompt): Int {
            return wholeLifeLifescore.getScorePercentages()[metric] ?: 0
        }
    }
}


enum class AssessmentPrompt(
    val displayName: String,
    val analyticsLabel: String,
    val icon: Int = -1,
    val questionId: Int = -1
) {
    CLARITY(
        "Clarity",
        "clarity",
        R.drawable.lifescore_daily_clarity,
        R.string.lifescore_daily_clarity
    ),
    ENERGY("Energy", "energy", R.drawable.lifescore_daily_energy, R.string.lifescore_daily_energy),
    NECESSITY(
        "Necessity",
        "necessity",
        R.drawable.lifescore_daily_necessity,
        R.string.lifescore_daily_necessity
    ),
    PRODUCTIVITY(
        "Productivity",
        "productivity",
        R.drawable.lifescore_daily_productivity,
        R.string.lifescore_daily_productivity
    ),
    INFLUENCE(
        "Influence",
        "influence",
        R.drawable.lifescore_daily_influence,
        R.string.lifescore_daily_influence
    ),
    COURAGE(
        "Courage",
        "courage",
        R.drawable.lifescore_daily_courage,
        R.string.lifescore_daily_courage
    ),
    MOVEMENT(
        "Movement",
        "movement",
        R.drawable.lifescore_daily_movement,
        R.string.lifescore_daily_movement
    ),
    MOOD("Mood", "mood", R.drawable.lifescore_daily_mood, R.string.lifescore_daily_mood),
    SLEEP("Sleep", "sleep", R.drawable.lifescore_daily_sleep, R.string.lifescore_daily_sleep),
    NUTRITION(
        "Nutrition",
        "nutrition",
        R.drawable.lifescore_daily_nutrition,
        R.string.lifescore_daily_nutrition
    ),
    HEALTH(
        "Health",
        "health",
        R.drawable.lifescore_whole_life_health,
        R.string.lifescore_whole_life_health
    ),
    MENTAL_AND_EMOTIONAL(
        "Mental and Emotional",
        "mental_and_emotional",
        R.drawable.lifescore_whole_life_mental,
        R.string.lifescore_whole_life_mental
    ),
    PARTNER_AND_LOVE(
        "Partner and Love",
        "partner_and_love",
        R.drawable.lifescore_whole_life_love,
        R.string.lifescore_whole_life_love
    ),
    FAMILY(
        "Family",
        "family",
        R.drawable.lifescore_whole_life_family,
        R.string.lifescore_whole_life_family
    ),
    FRIENDS(
        "Friends",
        "friends",
        R.drawable.lifescore_whole_life_friends,
        R.string.lifescore_whole_life_friends
    ),
    MISSION(
        "Mission",
        "mission",
        R.drawable.lifescore_whole_life_mission,
        R.string.lifescore_whole_life_mission
    ),
    EXPERIENCE(
        "Experience",
        "experience",
        R.drawable.lifescore_whole_life_experience,
        R.string.lifescore_whole_life_experience
    ),
    SPIRIT(
        "Spirit",
        "spirit",
        R.drawable.lifescore_whole_life_spirit,
        R.string.lifescore_whole_life_spirit
    ),
    FINANCE(
        "Finance",
        "finance",
        R.drawable.lifescore_whole_life_finance,
        R.string.lifescore_whole_life_finance
    ),
    LEARNING(
        "Learning",
        "learning",
        R.drawable.lifescore_whole_life_learning,
        R.string.lifescore_whole_life_learning
    ),
    ALL("All", "all");

    companion object {
        val dailyPrompts = entries.take(10)
        val wholeLifePrompts = entries.drop(10).dropLast(1)
        val dailyFilters = listOf(ALL) + dailyPrompts
        val wholeLifeFilters = listOf(ALL) + wholeLifePrompts
    }
}
