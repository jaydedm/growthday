package com.growthday.di

import com.growthday.domain.repository.UserRepository
import com.growthday.services.repository.UserRepositoryImpl
import dagger.Binds
import dagger.Module
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent

@Module
@InstallIn(SingletonComponent::class)
interface ProfileModule {
    @Binds
    fun bindProfileRepository(repository: UserRepositoryImpl): UserRepository
}
