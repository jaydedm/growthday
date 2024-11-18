package com.growthday.di

import com.growthday.domain.repository.StatsigRepository
import com.growthday.services.repository.StatsigRepositoryImpl
import dagger.Binds
import dagger.Module
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent

@Module
@InstallIn(SingletonComponent::class)
interface StatsigModule {
    @Binds
    fun bindStatsigRepository(repository: StatsigRepositoryImpl): StatsigRepository
}
