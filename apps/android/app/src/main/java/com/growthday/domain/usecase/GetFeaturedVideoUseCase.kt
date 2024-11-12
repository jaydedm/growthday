package com.growthday.domain.usecase

import com.amplifyframework.datastore.generated.model.Entity
import com.growthday.domain.repository.DashboardRepository
import com.growthday.services.api.response.Response
import kotlinx.coroutines.flow.Flow
import javax.inject.Inject

class GetFeaturedVideoUseCase @Inject constructor(
    private val dashboardRepository: DashboardRepository
) {
    suspend fun invoke(entityId: String): Flow<Response<Entity>> =
        dashboardRepository.getFeaturedVideo(entityId)
}
