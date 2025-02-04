package com.growthday.models

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.datastore.generated.model.EntityLike
import com.amplifyframework.datastore.generated.model.SocialProof
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.models.DailyCallViewModel.SubscriptionConnectionState
import com.growthday.services.DataDogService
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.requests.SocialProofRequests
import com.growthday.services.api.requests.listEntityLikeByEntityIdAndUserProfileId
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.launch

class EntityLikesViewModel : ViewModel() {
    val userLikesEntity = MutableStateFlow<Boolean>(false)
    val likesCount = MutableStateFlow<Int>(0)

    private var onUpdateSubscription: Job? = null
    private var onUpdateSubscriptionState by mutableStateOf(SubscriptionConnectionState.DISCONNECTED)

    fun getLikesCount(socialProof: SocialProof) {
        likesCount.value = socialProof.likesCount
    }

    fun getUserLikes(parentId: String) {
        viewModelScope.launch {
            val response = listEntityLikeByEntityIdAndUserProfileId(parentId)

            response?.let { response ->
                userLikesEntity.value = response.isNotEmpty()
            }
        }
    }

    suspend fun createEntityLike(socialProof: SocialProof) {
        val userId = AuthSessionModel.getUser().userId
        val userProfile =
            UserProfile.builder().owner(userId).publicProfileId(userId).displayName("").build()
        val entityLike =
            EntityLike.builder().userProfile(userProfile).socialProof(socialProof).build()
        val request = (ModelMutation.create(entityLike) as AppSyncGraphQLRequest).newBuilder()
            .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
            .build<EntityLike>()
        GrowthDayAPI.mutate(request)
    }

    suspend fun deleteEntityLike(socialProof: SocialProof) {
        val likes = listEntityLikeByEntityIdAndUserProfileId(socialProof.parentId)

        likes?.forEach { like ->
            viewModelScope.launch {
                val request = (ModelMutation.delete(like) as AppSyncGraphQLRequest).newBuilder()
                    .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                    .build<EntityLike>()
                GrowthDayAPI.mutate(request)
            }
        }
    }

    fun subscribe(parentId: String) {
        if (onUpdateSubscriptionState != SubscriptionConnectionState.DISCONNECTED) return

        onUpdateSubscription = viewModelScope.launch {
            val request = SocialProofRequests.onUpdate(parentId)
            GrowthDayAPI.subscribe(request)
                .catch { e ->
                    DataDogService.logException(
                        message = "EntityLikesViewModel - Failed to process Update subscription event",
                        throwable = e
                    )
                    onUpdateSubscriptionState = SubscriptionConnectionState.DISCONNECTED
                }
                .collect { socialProof ->
                    likesCount.value = socialProof.data.likesCount
                }
            onUpdateSubscriptionState = SubscriptionConnectionState.CONNECTED
        }
    }
}
