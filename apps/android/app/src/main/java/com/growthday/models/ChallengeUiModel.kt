package com.growthday.models

import com.amplifyframework.datastore.generated.model.ChallengeProgress

/**
 * Data model for displaying challenge information in the UI.
 *
 * @property challenge Challenge details (title, description, etc.).
 * @property inProgressChallenge User's progress in the challenge.
 * @property isStarted Whether the challenge has started.
 * @property isComplete Whether the challenge is complete.
 * @property joinCount Number of users who joined the challenge.
 * @property days Total number of challenge days.
 * @property totalTasks Total number of tasks in the challenge.
 * @property completedTasksCount Number of completed tasks.
 * @property imageUrl URL of the challenge image.
 */
data class ChallengeUiModel(
    val challenge: Challenge?,
    val inProgressChallenge: ChallengeProgress?,
    val isStarted: Boolean,
    val isComplete: Boolean,
    val joinCount: Int?,
    val days: Int,
    val totalTasks: Int,
    val completedTasksCount: Int,
    val imageUrl: String,
)
