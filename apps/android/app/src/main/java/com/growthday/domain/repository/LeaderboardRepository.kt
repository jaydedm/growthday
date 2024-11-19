package com.growthday.domain.repository

import com.growthday.models.SyncLeaderboard
import com.growthday.services.api.response.Response
import kotlinx.coroutines.flow.Flow
import java.util.Date

interface LeaderboardRepository {
    suspend fun getOwnerLeaderboard(date: Date): Flow<Response<List<SyncLeaderboard>>>
    suspend fun getStreaksLeaderboard(date: Date): Flow<Response<List<SyncLeaderboard>>>
    suspend fun getCoinsLeaderboard(date: Date): Flow<Response<List<SyncLeaderboard>>>
    suspend fun getReferralsLeaderboard(date: Date): Flow<Response<List<SyncLeaderboard>>>
    suspend fun loadMoreStreaksLeaderboards(
        date: Date,
    ): Flow<Response<List<SyncLeaderboard>>>

    suspend fun loadMoreCoinsLeaderboards(
        date: Date,
    ): Flow<Response<List<SyncLeaderboard>>>

    suspend fun loadMoreReferralsLeaderboards(
        date: Date,
    ): Flow<Response<List<SyncLeaderboard>>>
}
