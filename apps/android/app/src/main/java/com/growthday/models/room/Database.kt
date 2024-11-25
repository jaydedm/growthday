package com.growthday.models.room

import androidx.room.Database
import androidx.room.RoomDatabase
import androidx.room.TypeConverters
import com.growthday.models.room.converters.CdnImageConverter
import com.growthday.models.room.converters.DashboardConverter
import com.growthday.models.room.converters.DateConverter
import com.growthday.models.room.converters.LifescoreTypeConverter
import com.growthday.models.room.converters.TemporalConverter
import com.growthday.models.room.dao.DashboardCardItemDao
import com.growthday.models.room.dao.GrowthLoopDao
import com.growthday.models.room.entities.DashboardCardItemModel
import com.growthday.models.room.entities.GrowthLoopModel
import com.growthday.models.room.entities.GrowthLoopStepModel


@Database(
    entities = [
        DashboardCardItemModel::class,
        GrowthLoopModel::class,
        GrowthLoopStepModel::class
    ],
    version = 2
)
@TypeConverters(
    CdnImageConverter::class,
    DashboardConverter::class,
    DateConverter::class,
    TemporalConverter::class,
    LifescoreTypeConverter::class,
)

abstract class Database : RoomDatabase() {
    abstract fun dashboardCardItemDao(): DashboardCardItemDao
    abstract fun growthLoopDao(): GrowthLoopDao
}
