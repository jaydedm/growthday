package com.growthday.domain.repository

import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.services.api.response.Response
import kotlinx.coroutines.flow.Flow

interface UserRepository {
    suspend fun getUserProfile(): Flow<Response<UserProfile>>
    suspend fun createUserProfile(userProfile: UserProfile): Flow<Response<UserProfile>>
    suspend fun updateUserProfile(userProfile: UserProfile): Flow<Response<UserProfile>>
    suspend fun getPublicProfile(owner: String): Flow<Response<UserProfile>>
}
