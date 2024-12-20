package com.growthday.di

import com.growthday.domain.repository.ChecklistRepository
import com.growthday.services.repository.ChecklistRepositoryImpl
import dagger.Binds
import dagger.Module
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent

@Module
@InstallIn(SingletonComponent::class)
interface ChecklistModule {
    @Binds
    fun bindChecklistRepository(repository: ChecklistRepositoryImpl): ChecklistRepository
}
