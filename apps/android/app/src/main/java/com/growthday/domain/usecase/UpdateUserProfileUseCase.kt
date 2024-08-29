package com.growthday.domain.usecase

import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.repository.UserRepository
import com.growthday.services.api.response.Response
import kotlinx.coroutines.flow.Flow
import javax.inject.Inject

class UpdateUserProfileUseCase @Inject constructor(
    private val userRepository: UserRepository,
) {
    suspend fun invoke(userProfile: UserProfile): Flow<Response<UserProfile>> =
        userRepository.updateUserProfile(userProfile)
}
