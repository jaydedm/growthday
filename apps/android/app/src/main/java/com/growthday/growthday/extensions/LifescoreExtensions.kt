package com.growthday.growthday.extensions

import com.amplifyframework.datastore.generated.model.DailyLifescore
import com.amplifyframework.datastore.generated.model.MonthlyLifescore
import com.growthday.growthday.R
import com.growthday.growthday.models.AssessmentPrompt
import java.util.Locale
import kotlin.math.round


fun DailyLifescore.getScorePercentages(): Map<AssessmentPrompt, Int> {
    fun toPercentage(score: Int): Int {
        return (score / 5f * 100).toInt()
    }

    return mapOf(
        AssessmentPrompt.CLARITY to toPercentage(clarityScore),
        AssessmentPrompt.ENERGY to toPercentage(energyScore),
        AssessmentPrompt.NECESSITY to toPercentage(necessityScore),
        AssessmentPrompt.PRODUCTIVITY to toPercentage(productivityScore),
        AssessmentPrompt.INFLUENCE to toPercentage(influenceScore),
        AssessmentPrompt.COURAGE to toPercentage(courageScore),
        AssessmentPrompt.MOVEMENT to toPercentage(movementScore),
        AssessmentPrompt.MOOD to toPercentage(moodScore),
        AssessmentPrompt.SLEEP to toPercentage(sleepScore),
        AssessmentPrompt.NUTRITION to toPercentage(nutritionScore),
        AssessmentPrompt.ALL to (averageScorePercentage)

    )
}


fun MonthlyLifescore.getScorePercentages(): Map<AssessmentPrompt, Int> {
    fun toPercentage(score: Int): Int {
        return (score / 10f * 100).toInt()
    }

    return mapOf(
        AssessmentPrompt.HEALTH to toPercentage(healthScore),
        AssessmentPrompt.MENTAL_AND_EMOTIONAL to toPercentage(mentalAndEmotionalScore),
        AssessmentPrompt.PARTNER_AND_LOVE to toPercentage(partnerAndLoveScore),
        AssessmentPrompt.FAMILY to toPercentage(familyScore),
        AssessmentPrompt.FRIENDS to toPercentage(friendScore),
        AssessmentPrompt.MISSION to toPercentage(missionScore),
        AssessmentPrompt.EXPERIENCE to toPercentage(experienceScore),
        AssessmentPrompt.SPIRIT to toPercentage(spiritScore),
        AssessmentPrompt.FINANCE to toPercentage(financeScore),
        AssessmentPrompt.LEARNING to toPercentage(learningScore),
        AssessmentPrompt.ALL to (averageScorePercentage)

    )
}

