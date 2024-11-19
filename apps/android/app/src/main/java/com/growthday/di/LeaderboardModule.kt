package com.growthday.di

import com.growthday.domain.repository.LeaderboardRepository
import com.growthday.services.repository.LeaderboardRepositoryImpl
import dagger.Binds
import dagger.Module
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent

@Module
@InstallIn(SingletonComponent::class)
interface LeaderboardModule {
    @Binds
    fun bindLeaderboardRepository(repository: LeaderboardRepositoryImpl): LeaderboardRepository
}
