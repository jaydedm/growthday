package com.growthday.domain.usecase

import com.growthday.domain.repository.DashboardRepository
import com.growthday.models.room.entities.DashboardCardItemModel
import com.growthday.services.api.response.Response
import kotlinx.coroutines.flow.Flow
import javax.inject.Inject

class GetDashboardCardItemByIdUseCase @Inject constructor(
    private val dashboardRepository: DashboardRepository
) {
    suspend fun invoke(id: String): Flow<Response<DashboardCardItemModel>> =
        dashboardRepository.getDashboardCardItemById(id)
}
