package com.growthday.di

import com.growthday.domain.repository.DashboardRepository
import com.growthday.domain.repository.GrowthLoopRepository
import com.growthday.services.repository.DashboardRepositoryImpl
import com.growthday.services.repository.GrowthLoopRepositoryImpl
import dagger.Binds
import dagger.Module
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent

@Module
@InstallIn(SingletonComponent::class)
interface DashboardModule {
    @Binds
    fun bindDashboardRepository(repository: DashboardRepositoryImpl): DashboardRepository

    @Binds
    fun bindGrowthLoopRepository(repository: GrowthLoopRepositoryImpl): GrowthLoopRepository
}
