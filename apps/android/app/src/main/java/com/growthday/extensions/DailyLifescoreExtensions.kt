package com.growthday.extensions

import com.amplifyframework.datastore.generated.model.DailyLifescore
import com.growthday.models.AssessmentPrompt

fun DailyLifescore.scoreMap(): Map<String, Int> {
    return mapOf(
        AssessmentPrompt.CLARITY.analyticsLabel to this.clarityScore,
        AssessmentPrompt.ENERGY.analyticsLabel to this.energyScore,
        AssessmentPrompt.NECESSITY.analyticsLabel to this.necessityScore,
        AssessmentPrompt.PRODUCTIVITY.analyticsLabel to this.productivityScore,
        AssessmentPrompt.INFLUENCE.analyticsLabel to this.influenceScore,
        AssessmentPrompt.COURAGE.analyticsLabel to this.courageScore,
        AssessmentPrompt.MOVEMENT.analyticsLabel to this.movementScore,
        AssessmentPrompt.MOOD.analyticsLabel to this.moodScore,
        AssessmentPrompt.SLEEP.analyticsLabel to this.sleepScore,
        AssessmentPrompt.NUTRITION.analyticsLabel to this.nutritionScore
    )
}
