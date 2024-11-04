package com.growthday.di

import com.growthday.domain.repository.RecentlyPlayedRepository
import com.growthday.services.repository.RecentlyPlayedRepositoryImpl
import dagger.Binds
import dagger.Module
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent

@Module
@InstallIn(SingletonComponent::class)
interface RecentlyPlayedModule {
    @Binds
    fun bindRecentlyPlayedRepository(repository: RecentlyPlayedRepositoryImpl): RecentlyPlayedRepository
}


