package com.growthday.models.room.dao

import androidx.paging.PagingSource
import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import com.growthday.models.room.entities.DashboardCardItemModel
import java.util.Date

@Dao
interface DashboardCardItemDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(cardItems: List<DashboardCardItemModel>)

    @Query("DELETE FROM dashboard_card_item")
    suspend fun clearAll()

    @Query("SELECT * FROM dashboard_card_item WHERE date = :date")
    suspend fun getBy(date: Date): List<DashboardCardItemModel>

    @Query("SELECT * FROM dashboard_card_item WHERE date = :date")
    fun pagingSource(date: Date): PagingSource<Int, DashboardCardItemModel>

    @Query("SELECT * FROM dashboard_card_item WHERE entityId = :entityId")
    suspend fun getByEntityId(entityId: String): DashboardCardItemModel?

    @Query("SELECT * FROM dashboard_card_item WHERE id = :id")
    suspend fun getById(id: String): DashboardCardItemModel?
}
