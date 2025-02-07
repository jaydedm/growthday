package com.growthday.domain.repository

import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import kotlinx.coroutines.flow.StateFlow

interface RecentlyPlayedRepository {
    companion object {
        const val COMPLETION_THRESHOLD = 95.0
    }

    val items: StateFlow<List<RecentlyPlayed>?>
    val lastUpdatedRecentlyPlayed: StateFlow<RecentlyPlayed?>

    suspend fun prepare()
    suspend fun reset()
    suspend fun createCourseRecentlyPlayed(course: Entity): RecentlyPlayed?
    suspend fun createLessonRecentlyPlayed(course: Entity, selectedLesson: Entity): RecentlyPlayed?
    suspend fun createReplayRecentlyPlayed(replay: Entity): RecentlyPlayed?
    suspend fun createFeaturedVideoRecentlyPlayed(featuredVideo: Entity): RecentlyPlayed?
    suspend fun createGrowthRecVideoRecentlyPlayed(featuredVideo: Entity): RecentlyPlayed?
    suspend fun createDailyFireRecentlyPlayed(dailyFire: Entity): RecentlyPlayed?
    fun getRecentlyPlayedBy(entityId: String): RecentlyPlayed?
}
