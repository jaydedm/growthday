package com.growthday.utils

import com.growthday.extensions.getScorePercentages
import com.growthday.models.AssessmentPrompt
import com.growthday.models.Lifescore
import kotlin.math.round

data class LifescoreMetric(
    val label: String,
    val score: Int,
    val percentDifference: Int?
)

object LifescoreCalculator {

    fun calculatePercentDifference(
        currentPercentage: Int?,
        previousPercentage: Int?
    ): Int? {
        return if (currentPercentage != null && previousPercentage != null) {
            round(
                ((currentPercentage.toFloat() - previousPercentage.toFloat()) / previousPercentage) * 100f
            ).toInt()
        } else {
            null
        }
    }

    fun getMetrics(
        lifescore: Lifescore,
        previousLifescore: Lifescore?
    ): List<LifescoreMetric> {
        val previousScorePercentages = when (previousLifescore) {
            is Lifescore.Daily -> previousLifescore.dailyLifescore.getScorePercentages()
            is Lifescore.WholeLife -> previousLifescore.wholeLifeLifescore.getScorePercentages()
            else -> emptyMap()
        }

        return when (lifescore) {
            is Lifescore.Daily -> getMetricsForPrompts(
                prompts = AssessmentPrompt.dailyPrompts,
                percentages = lifescore.dailyLifescore.getScorePercentages(),
                previousPercentages = previousScorePercentages
            )

            is Lifescore.WholeLife -> getMetricsForPrompts(
                prompts = AssessmentPrompt.wholeLifePrompts,
                percentages = lifescore.wholeLifeLifescore.getScorePercentages(),
                previousPercentages = previousScorePercentages
            )
        }
    }

    private fun getMetricsForPrompts(
        prompts: List<AssessmentPrompt>,
        percentages: Map<AssessmentPrompt, Int>,
        previousPercentages: Map<AssessmentPrompt, Int>
    ): List<LifescoreMetric> {
        return prompts.map { prompt ->
            val score = percentages[prompt]
            val previousScore = previousPercentages[prompt]
            LifescoreMetric(
                label = prompt.displayName,
                score = score ?: 0,
                percentDifference = calculatePercentDifference(score, previousScore)
            )
        }
    }
}
