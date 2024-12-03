package com.growthday.models.room.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Transaction
import com.growthday.models.room.entities.GrowthLoopModel
import com.growthday.models.room.entities.GrowthLoopProgressModel
import com.growthday.models.room.entities.GrowthLoopStepModel
import kotlinx.coroutines.flow.Flow

@Dao
interface GrowthLoopDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(growthLoop: GrowthLoopModel)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(growthLoopSteps: List<GrowthLoopStepModel>)

    @Transaction
    @Query("SELECT * FROM growth_loop WHERE growth_loop.owner = :owner AND date = :date")
    fun getProgressBy(owner: String, date: String): GrowthLoopProgressModel?

    @Transaction
    @Query("SELECT * FROM growth_loop WHERE growth_loop.owner = :owner AND growth_loop.date = :date")
    fun getGrowthLoopProgressFlow(owner: String, date: String): Flow<GrowthLoopProgressModel>

    @Transaction
    suspend fun insertProgressWithSteps(
        growthLoop: GrowthLoopModel,
        steps: List<GrowthLoopStepModel>
    ) {
        insert(growthLoop)
        insertAll(steps)
    }

    @Query("DELETE FROM growth_loop_step WHERE date = :date")
    suspend fun deleteStepsBy(date: String)

    @Query("DELETE FROM growth_loop WHERE owner = :owner AND date = :date")
    suspend fun deleteLoopBy(owner: String, date: String)

    @Transaction
    suspend fun deleteProgressBy(owner: String, date: String) {
        deleteStepsBy(date)
        deleteLoopBy(owner, date)
    }

    @Query("DELETE FROM growth_loop")
    suspend fun clearAll()
}
