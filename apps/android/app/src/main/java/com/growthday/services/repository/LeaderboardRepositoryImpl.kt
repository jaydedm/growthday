package com.growthday.services.repository

import com.growthday.domain.repository.LeaderboardRepository
import com.growthday.models.SyncLeaderboard
import com.growthday.services.api.requests.LeaderboardRequests
import com.growthday.services.api.response.Response
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import java.util.Date
import javax.inject.Inject

class LeaderboardRepositoryImpl @Inject constructor() : LeaderboardRepository {
    private var coinsNextToken: String? = null
    private var streaksNextToken: String? = null
    private var referralsNextToken: String? = null

    override suspend fun getOwnerLeaderboard(date: Date): Flow<Response<List<SyncLeaderboard>>> =
        flow {
            emit(Response.Loading)
            try {
                val syncLeaderboards = LeaderboardRequests.listOwnerLeaderboardsFor(date)
                if (syncLeaderboards.data.items.isNotEmpty()) {
                    emit(Response.Success(syncLeaderboards.data.items))
                } else {
                    emit(Response.Error(Exception("No leaderboard found")))
                }
            } catch (e: Exception) {
                emit(Response.Error(e))
            }
        }

    override suspend fun getStreaksLeaderboard(date: Date): Flow<Response<List<SyncLeaderboard>>> =
        flow {
            emit(Response.Loading)
            try {
                val syncLeaderboards = LeaderboardRequests.listLeaderboardStreaksFor(date)
                if (syncLeaderboards.data.items.isNotEmpty()) {
                    streaksNextToken = syncLeaderboards.data.nextToken
                    emit(Response.Success(syncLeaderboards.data.items))
                } else {
                    emit(Response.Error(Exception("No leaderboard found")))
                }
            } catch (e: Exception) {
                emit(Response.Error(e))
            }
        }

    override suspend fun getCoinsLeaderboard(date: Date): Flow<Response<List<SyncLeaderboard>>> =
        flow {
            emit(Response.Loading)
            try {
                val syncLeaderboards = LeaderboardRequests.listLeaderboardCoinsFor(date)
                if (syncLeaderboards.data.items.isNotEmpty()) {
                    coinsNextToken = syncLeaderboards.data.nextToken
                    emit(Response.Success(syncLeaderboards.data.items))
                } else {
                    emit(Response.Error(Exception("No leaderboard found")))
                }
            } catch (e: Exception) {
                emit(Response.Error(e))
            }
        }

    override suspend fun getReferralsLeaderboard(date: Date): Flow<Response<List<SyncLeaderboard>>> =
        flow {
            emit(Response.Loading)
            try {
                val syncLeaderboards = LeaderboardRequests.listLeaderboardReferralsFor(date)
                if (syncLeaderboards.data.items.isNotEmpty()) {
                    referralsNextToken = syncLeaderboards.data.nextToken
                    emit(Response.Success(syncLeaderboards.data.items))
                } else {
                    emit(Response.Error(Exception("No leaderboard found")))
                }
            } catch (e: Exception) {
                emit(Response.Error(e))
            }
        }

    override suspend fun loadMoreStreaksLeaderboards(
        date: Date,
    ): Flow<Response<List<SyncLeaderboard>>> = flow {
        emit(Response.Loading)
        try {
            val syncLeaderboards =
                LeaderboardRequests.listLeaderboardStreaksFor(date, streaksNextToken)
            if (syncLeaderboards.data.items.isNotEmpty()) {
                streaksNextToken = syncLeaderboards.data.nextToken
                emit(Response.Success(syncLeaderboards.data.items))
            } else {
                emit(Response.Error(Exception("No leaderboard found")))
            }
        } catch (e: Exception) {
            emit(Response.Error(e))
        }
    }

    override suspend fun loadMoreCoinsLeaderboards(
        date: Date,
    ): Flow<Response<List<SyncLeaderboard>>> = flow {
        emit(Response.Loading)
        try {
            val syncLeaderboards = LeaderboardRequests.listLeaderboardCoinsFor(date, coinsNextToken)
            if (syncLeaderboards.data.items.isNotEmpty()) {
                coinsNextToken = syncLeaderboards.data.nextToken
                emit(Response.Success(syncLeaderboards.data.items))
            } else {
                emit(Response.Error(Exception("No leaderboard found")))
            }
        } catch (e: Exception) {
            emit(Response.Error(e))
        }
    }

    override suspend fun loadMoreReferralsLeaderboards(
        date: Date,
    ): Flow<Response<List<SyncLeaderboard>>> = flow {
        emit(Response.Loading)
        try {
            val syncLeaderboards =
                LeaderboardRequests.listLeaderboardReferralsFor(date, referralsNextToken)
            if (syncLeaderboards.data.items.isNotEmpty()) {
                referralsNextToken = syncLeaderboards.data.nextToken
                emit(Response.Success(syncLeaderboards.data.items))
            } else {
                emit(Response.Error(Exception("No leaderboard found")))
            }
        } catch (e: Exception) {
            emit(Response.Error(e))
        }
    }
}
