package com.growthday.extensions

import com.amplifyframework.datastore.generated.model.MonthlyLifescore
import com.growthday.models.AssessmentPrompt

fun MonthlyLifescore.scoreMap(): Map<String, Int> {
    return mapOf(
        AssessmentPrompt.HEALTH.analyticsLabel to this.healthScore,
        AssessmentPrompt.MENTAL_AND_EMOTIONAL.analyticsLabel to this.mentalAndEmotionalScore,
        AssessmentPrompt.PARTNER_AND_LOVE.analyticsLabel to this.partnerAndLoveScore,
        AssessmentPrompt.FAMILY.analyticsLabel to this.familyScore,
        AssessmentPrompt.FRIENDS.analyticsLabel to this.friendScore,
        AssessmentPrompt.MISSION.analyticsLabel to this.missionScore,
        AssessmentPrompt.EXPERIENCE.analyticsLabel to this.experienceScore,
        AssessmentPrompt.SPIRIT.analyticsLabel to this.spiritScore,
        AssessmentPrompt.FINANCE.analyticsLabel to this.financeScore,
        AssessmentPrompt.LEARNING.analyticsLabel to this.learningScore,
    )
}
