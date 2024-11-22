package com.growthday.di

import com.growthday.domain.repository.MediaPlayerRepository
import com.growthday.domain.repository.MediaPreferencesRepository
import com.growthday.services.repository.MediaPlayerRepositoryImpl
import com.growthday.services.repository.MediaPreferencesRepositoryImpl
import dagger.Binds
import dagger.Module
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent

@Module
@InstallIn(SingletonComponent::class)
interface MediaModule {
    @Binds
    fun bindMediaControllerRepository(repository: MediaPlayerRepositoryImpl): MediaPlayerRepository

    @Binds
    fun bindMediaPreferencesRepository(repository: MediaPreferencesRepositoryImpl): MediaPreferencesRepository
}
