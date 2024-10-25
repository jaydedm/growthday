package com.growthday.di

import com.growthday.domain.repository.BrazeRepository
import com.growthday.services.repository.BrazeRepositoryImpl
import dagger.Binds
import dagger.Module
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent

@Module
@InstallIn(SingletonComponent::class)
interface BrazeModule {
    @Binds
    fun bindBrazeRepository(repository: BrazeRepositoryImpl): BrazeRepository
}
