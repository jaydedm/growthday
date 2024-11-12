package com.growthday.domain.usecase

import com.growthday.domain.repository.DashboardRepository
import com.growthday.models.room.entities.DashboardCardItemModel
import com.growthday.services.api.response.Response
import kotlinx.coroutines.flow.Flow
import javax.inject.Inject

class GetDashboardCardItemByEntityIdUseCase @Inject constructor(
    private val dashboardRepository: DashboardRepository
) {
    suspend fun invoke(entityId: String): Flow<Response<DashboardCardItemModel>> =
        dashboardRepository.getDashboardCardItemByEntityId(entityId)
}
