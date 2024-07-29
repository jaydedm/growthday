package com.growthday.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.growthday.growthday.R
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn

class LifescoresViewModel() : ViewModel() {
    private val _assessmentScores = MutableStateFlow<Map<LifescoreMetric, Int>>(emptyMap())
    val assessmentScores: StateFlow<Map<LifescoreMetric, Int>> = _assessmentScores

    private val _currentAssessmentQuestionIndex = MutableStateFlow(0)
    val currentAssessmentQuestionIndex: StateFlow<Int> = _currentAssessmentQuestionIndex

    private val _lifescoreType = MutableStateFlow(LifescoreType.DAILY)
    val lifescoreType: StateFlow<LifescoreType> = _lifescoreType

    val lifescoreQuestions = lifescoreType.map {
        lifescoreQuestionsMap[it]
    }.stateIn(
        viewModelScope, SharingStarted.WhileSubscribed(), lifescoreQuestionsMap[LifescoreType.DAILY]
    )

    fun updateAssessmentScores(metric: LifescoreMetric, score: Int) {
        _assessmentScores.value = _assessmentScores.value.toMutableMap().apply {
            this[metric] = score
        }
    }

    fun setAssessmentQuestionIndex(currentQuestionIndex: Int) {
        _currentAssessmentQuestionIndex.value = currentQuestionIndex
    }

    fun setLifescoreType(lifescoreType: LifescoreType) {
        _lifescoreType.value = lifescoreType
    }

    fun resetAssessmentState() {
        _assessmentScores.value = emptyMap()
        _currentAssessmentQuestionIndex.value = 0
        _lifescoreType.value = LifescoreType.DAILY
    }
}

enum class LifescoreType(val value: Int) {
    DAILY(0), WHOLE_LIFE(1)
}

enum class DailyLifescoreMetric(val displayName: String) {
    CLARITY("Clarity"),
    ENERGY("Energy"),
    NECESSITY("Necessity"),
    PRODUCTIVITY("Productivity"),
    INFLUENCE("Influence"),
    COURAGE("Courage"),
    MOVEMENT("Movement"),
    MOOD("Mood"),
    SLEEP("Sleep"),
    NUTRITION("Nutrition");

    override fun toString(): String {
        return displayName
    }
}

enum class WholeLifeLifescoreMetric(val displayName: String) {
    HEALTH("Health"),
    MENTAL_AND_EMOTIONAL("Mental and Emotional"),
    PARTNER_AND_LOVE("Partner and Love"),
    FAMILY("Family"),
    FRIENDS("Friends"),
    MISSION("Mission"),
    EXPERIENCE("Experience"),
    SPIRIT("Spirit"),
    FINANCE("Finance"),
    LEARNING("Learning");

    override fun toString(): String {
        return displayName
    }
}

sealed class LifescoreMetric {
    data class Daily(val metric: DailyLifescoreMetric) : LifescoreMetric() {
        override fun toString(): String {
            return metric.displayName
        }
    }

    data class WholeLife(val metric: WholeLifeLifescoreMetric) : LifescoreMetric() {
        override fun toString(): String {
            return metric.displayName
        }
    }
}

data class LifescoreQuestion(
    val questionId: Int,
    val icon: Int,
    val metric: LifescoreMetric
)

val lifescoreQuestionsMap: Map<LifescoreType, List<LifescoreQuestion>> = mapOf(
    LifescoreType.DAILY to listOf(
        LifescoreQuestion(
            questionId = R.string.lifescore_daily_clarity,
            icon = R.drawable.lifescore_daily_clarity,
            metric = LifescoreMetric.Daily(DailyLifescoreMetric.CLARITY)
        ), LifescoreQuestion(
            questionId = R.string.lifescore_daily_energy,
            icon = R.drawable.lifescore_daily_energy,
            metric = LifescoreMetric.Daily(DailyLifescoreMetric.ENERGY)
        ), LifescoreQuestion(
            questionId = R.string.lifescore_daily_necessity,
            icon = R.drawable.lifescore_daily_necessity,
            metric = LifescoreMetric.Daily(DailyLifescoreMetric.NECESSITY)
        ), LifescoreQuestion(
            questionId = R.string.lifescore_daily_productivity,
            icon = R.drawable.lifescore_daily_productivity,
            metric = LifescoreMetric.Daily(DailyLifescoreMetric.PRODUCTIVITY)
        ), LifescoreQuestion(
            questionId = R.string.lifescore_daily_influence,
            icon = R.drawable.lifescore_daily_influence,
            metric = LifescoreMetric.Daily(DailyLifescoreMetric.INFLUENCE)
        ), LifescoreQuestion(
            questionId = R.string.lifescore_daily_courage,
            icon = R.drawable.lifescore_daily_courage,
            metric = LifescoreMetric.Daily(DailyLifescoreMetric.COURAGE)
        ), LifescoreQuestion(
            questionId = R.string.lifescore_daily_movement,
            icon = R.drawable.lifescore_daily_movement,
            metric = LifescoreMetric.Daily(DailyLifescoreMetric.MOVEMENT)
        ), LifescoreQuestion(
            questionId = R.string.lifescore_daily_mood,
            icon = R.drawable.lifescore_daily_mood,
            metric = LifescoreMetric.Daily(DailyLifescoreMetric.MOOD)
        ), LifescoreQuestion(
            questionId = R.string.lifescore_daily_sleep,
            icon = R.drawable.lifescore_daily_sleep,
            metric = LifescoreMetric.Daily(DailyLifescoreMetric.SLEEP)
        ), LifescoreQuestion(
            questionId = R.string.lifescore_daily_nutrition,
            icon = R.drawable.lifescore_daily_nutrition,
            metric = LifescoreMetric.Daily(DailyLifescoreMetric.NUTRITION)
        )
    ),
    LifescoreType.WHOLE_LIFE to listOf(
        LifescoreQuestion(
            questionId = R.string.lifescore_whole_life_health,
            icon = R.drawable.lifescore_whole_life_health,
            metric = LifescoreMetric.WholeLife(WholeLifeLifescoreMetric.HEALTH)
        ),
        LifescoreQuestion(
            questionId = R.string.lifescore_whole_life_mental,
            icon = R.drawable.lifescore_whole_life_mental,
            metric = LifescoreMetric.WholeLife(WholeLifeLifescoreMetric.MENTAL_AND_EMOTIONAL)
        ),
        LifescoreQuestion(
            questionId = R.string.lifescore_whole_life_love,
            icon = R.drawable.lifescore_whole_life_love,
            metric = LifescoreMetric.WholeLife(WholeLifeLifescoreMetric.PARTNER_AND_LOVE)
        ),
        LifescoreQuestion(
            questionId = R.string.lifescore_whole_life_family,
            icon = R.drawable.lifescore_whole_life_family,
            metric = LifescoreMetric.WholeLife(WholeLifeLifescoreMetric.FAMILY)
        ),
        LifescoreQuestion(
            questionId = R.string.lifescore_whole_life_friends,
            icon = R.drawable.lifescore_whole_life_friends,
            metric = LifescoreMetric.WholeLife(WholeLifeLifescoreMetric.FRIENDS)
        ),
        LifescoreQuestion(
            questionId = R.string.lifescore_whole_life_mission,
            icon = R.drawable.lifescore_whole_life_mission,
            metric = LifescoreMetric.WholeLife(WholeLifeLifescoreMetric.MISSION)
        ),
        LifescoreQuestion(
            questionId = R.string.lifescore_whole_life_experience,
            icon = R.drawable.lifescore_whole_life_experience,
            metric = LifescoreMetric.WholeLife(WholeLifeLifescoreMetric.EXPERIENCE)
        ),
        LifescoreQuestion(
            questionId = R.string.lifescore_whole_life_spirit,
            icon = R.drawable.lifescore_whole_life_spirit,
            metric = LifescoreMetric.WholeLife(WholeLifeLifescoreMetric.SPIRIT)
        ),
        LifescoreQuestion(
            questionId = R.string.lifescore_whole_life_finance,
            icon = R.drawable.lifescore_whole_life_finance,
            metric = LifescoreMetric.WholeLife(WholeLifeLifescoreMetric.FINANCE)
        ),
        LifescoreQuestion(
            questionId = R.string.lifescore_whole_life_learning,
            icon = R.drawable.lifescore_whole_life_learning,
            metric = LifescoreMetric.WholeLife(WholeLifeLifescoreMetric.LEARNING)
        ),
    )
)
