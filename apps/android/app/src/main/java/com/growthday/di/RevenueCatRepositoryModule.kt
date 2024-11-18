package com.growthday.di

import com.growthday.domain.repository.RevenueCatRepository
import com.growthday.services.repository.RevenueCatRepositoryImpl
import dagger.Binds
import dagger.Module
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent

@Module
@InstallIn(SingletonComponent::class)
interface RevenueCatRepositoryModule {
    @Binds
    fun bindRevenueCatRepository(repository: RevenueCatRepositoryImpl): RevenueCatRepository
}
