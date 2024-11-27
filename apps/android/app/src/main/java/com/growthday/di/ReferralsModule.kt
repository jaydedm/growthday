package com.growthday.di

import com.growthday.domain.repository.ReferralsRepository
import com.growthday.services.repository.ReferralsRepositoryImpl
import dagger.Binds
import dagger.Module
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent

@Module
@InstallIn(SingletonComponent::class)
interface ReferralsModule {
    @Binds
    fun bindReferralsRepository(repository: ReferralsRepositoryImpl): ReferralsRepository
}
