package com.growthday.di

import android.content.Context
import androidx.room.Room
import com.growthday.models.room.Database
import com.growthday.models.room.dao.DashboardCardItemDao
import com.growthday.models.room.dao.GrowthLoopDao
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
class DatabaseModule {

    @Provides
    @Singleton
    fun provideDatabase(@ApplicationContext context: Context): Database {
        return Room.databaseBuilder(
            context,
            Database::class.java,
            "growthday.db"
        ).fallbackToDestructiveMigration().build()
    }

    @Provides
    @Singleton
    fun provideDashboardCardItemDao(database: Database): DashboardCardItemDao {
        return database.dashboardCardItemDao()
    }

    @Provides
    @Singleton
    fun provideGrowthLoopDao(database: Database): GrowthLoopDao {
        return database.growthLoopDao()
    }
}
