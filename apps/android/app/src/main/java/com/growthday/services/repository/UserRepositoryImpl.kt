package com.growthday.services.repository

import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.api.graphql.model.ModelQuery
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.domain.repository.UserRepository
import com.growthday.models.AuthSessionModel
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.response.Response
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import javax.inject.Inject

class UserRepositoryImpl @Inject constructor() : UserRepository {

    override suspend fun getUserProfile(): Flow<Response<UserProfile>> =
        flow {
            try {
                val request = ModelQuery[UserProfile::class.java, AuthSessionModel.getUser().userId]
                val result = GrowthDayAPI.query(request)
                if (result != null) {
                    emit(Response.Success(result))
                } else {
                    emit(Response.Error(Exception("Failed to fetch user profile")))
                }
            } catch (e: Exception) {
                emit(Response.Error(e))
            }
        }

    override suspend fun createUserProfile(userProfile: UserProfile): Flow<Response<UserProfile>> =
        flow {
            try {
                val req = (ModelMutation.create(userProfile) as AppSyncGraphQLRequest<UserProfile>)
                    .newBuilder()
                    .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                    .build<UserProfile>()
                val result = GrowthDayAPI.mutate(req)
                if (result != null) {
                    emit(Response.Success(result))
                } else {
                    emit(Response.Error(Exception("Failed to create user profile")))
                }
            } catch (e: Exception) {
                emit(Response.Error(e))
            }
        }

    override suspend fun updateUserProfile(userProfile: UserProfile): Flow<Response<UserProfile>> =
        flow {
            try {
                val req = (ModelMutation.update(userProfile) as AppSyncGraphQLRequest<UserProfile>)
                    .newBuilder()
                    .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                    .build<UserProfile>()
                val result = GrowthDayAPI.mutate(req)
                if (result != null) {
                    emit(Response.Success(result))
                } else {
                    emit(Response.Error(Exception("Failed to update user profile")))
                }
            } catch (e: Exception) {
                emit(Response.Error(e))
            }
        }

    override suspend fun getPublicProfile(owner: String): Flow<Response<UserProfile>> =
        flow {
            try {
                val request = ModelQuery[UserProfile::class.java, owner]
                val result = GrowthDayAPI.query(request)
                if (result != null) {
                    emit(Response.Success(result))
                } else {
                    emit(Response.Error(Exception("Failed to fetch user profile")))
                }
            } catch (e: Exception) {
                emit(Response.Error(e))
            }
        }
}
