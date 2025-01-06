package com.growthday.di

import com.growthday.domain.repository.CourseCertificateRepository
import com.growthday.services.repository.CourseCertificateRepositoryImpl
import dagger.Binds
import dagger.Module
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent

@Module
@InstallIn(SingletonComponent::class)
interface CourseCertificateModule {
    @Binds
    fun bindCourseCertificateRepository(repository: CourseCertificateRepositoryImpl): CourseCertificateRepository
}
