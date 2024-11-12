package com.growthday.domain.usecase

import com.growthday.domain.repository.DashboardRepository
import com.growthday.models.room.entities.DashboardCardItemModel
import com.growthday.services.api.response.Response
import kotlinx.coroutines.flow.Flow
import java.util.Date
import javax.inject.Inject

class GetDashboardCardsByDateUseCase @Inject constructor(
    private val dashboardRepository: DashboardRepository
) {
    suspend fun invoke(date: Date): Flow<Response<List<DashboardCardItemModel>>> =
        dashboardRepository.getDashboardCardItemsByDate(date)
}
