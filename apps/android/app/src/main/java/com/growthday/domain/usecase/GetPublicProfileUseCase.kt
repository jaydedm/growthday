package com.growthday.domain.usecase

import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.repository.UserRepository
import com.growthday.services.api.response.Response
import kotlinx.coroutines.flow.Flow
import javax.inject.Inject

class GetPublicProfileUseCase @Inject constructor(
    private val userRepository: UserRepository
) {
    suspend fun invoke(owner: String): Flow<Response<UserProfile>> =
        userRepository.getPublicProfile(owner)
}
