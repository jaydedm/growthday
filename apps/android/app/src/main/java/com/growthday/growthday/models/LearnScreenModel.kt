package com.growthday.growthday.models

import android.util.Log
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import com.amplifyframework.api.ApiException
import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.model.ModelSubscription
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.growthday.services.api.FetchStatus
import com.growthday.growthday.services.api.queries.listEntitiesByType
import com.growthday.growthday.services.api.queries.listUserRecentlyPlayed
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.FlowPreview
import kotlinx.coroutines.async
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.launch

class LearnScreenModel : ViewModel() {
    private val _recentlyPlayed = MutableStateFlow<List<RecentlyPlayed>>(emptyList())
    val courses = MutableLiveData(emptyList<Entity>())
    val replays = MutableLiveData(emptyList<Entity>())
    val recentlyPlayed: StateFlow<List<RecentlyPlayed>> = _recentlyPlayed
    val courseFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)
    val replayFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)

    @OptIn(ExperimentalCoroutinesApi::class, FlowPreview::class)
    private val listenForRecentlyPlayedCreatedJob = CoroutineScope(Dispatchers.IO).launch {
        try {
            val req =
                (ModelSubscription.onCreate(RecentlyPlayed::class.java) as AppSyncGraphQLRequest).newBuilder()
                    .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                    .build<RecentlyPlayed>()
            Amplify.API.subscribe(req)
                .catch {
                    val err = it
                    Log.e("LearnScreenModel", "Error on subscription", err)
                }
                .collect {
                    Log.i("LearnScreenModel", "Todo created!  ${it.data.entityId}")
                    updateRecentlyPlayedShelfData(it.data)
                }
        } catch (notEstablished: ApiException) {
            Log.e("LearnScreenModel", "Subscription not established", notEstablished)
        }
    }

    @OptIn(ExperimentalCoroutinesApi::class, FlowPreview::class)
    private val listenForRecentlyPlayedUpdatedJob = CoroutineScope(Dispatchers.IO).launch {
        try {
            val req =
                (ModelSubscription.onUpdate(RecentlyPlayed::class.java) as AppSyncGraphQLRequest).newBuilder()
                    .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                    .build<RecentlyPlayed>()
            Amplify.API.subscribe(req)
                .catch {
                    val err = it
                    Log.e("LearnScreenModel", "Error on subscription", err)
                }
                .collect {
                    Log.i("LearnScreenModel", "Todo created!  ${it.data.entityId}")
                    updateRecentlyPlayedShelfData(it.data)
                }
        } catch (notEstablished: ApiException) {
            Log.e("LearnScreenModel", "Subscription not established", notEstablished)
        }
    }

    private fun updateRecentlyPlayedShelfData(newRecentlyPlayed: RecentlyPlayed) {
        recentlyPlayed.value.let { recentlyPlayedList ->
            val updatedRecentlyPlayedItems = recentlyPlayedList.toMutableList()
            val index = recentlyPlayedList.indexOfFirst { item ->
                item.entityId == newRecentlyPlayed.entityId
            }
            if (index != -1) {
                updatedRecentlyPlayedItems[index] = newRecentlyPlayed
            } else {
                // Optionally, handle the case where the item does not exist in the list
                updatedRecentlyPlayedItems.add(newRecentlyPlayed)
            }
            _recentlyPlayed.value =
                (updatedRecentlyPlayedItems.sortedByDescending { it.lastPlayedAt })
        }
    }

    init {
        CoroutineScope(Dispatchers.IO).launch {
            val owner = AuthSessionModel.getUser().userId
            val coursesDeferred = async { listEntitiesByType(type = EntityType.COURSE, limit = 20) }
            val replaysDeferred = async { listEntitiesByType(type = EntityType.REPLAY, limit = 20) }
            val recentlyPlayedDeferred = async { listUserRecentlyPlayed(owner = "$owner::$owner", limit = 20) }

            coursesDeferred.await().apply {
                if (this == null) {
                    courseFetchStatus.postValue(FetchStatus.ERROR)
                } else {
                    courses.let {
                        when (it) {
                            emptyList<Entity>() -> {
                                courseFetchStatus.postValue(FetchStatus.NO_RESULTS)
                            }

                            else -> {
                                courses.postValue(this.items.toList())
                                courseFetchStatus.postValue(FetchStatus.SUCCESS)
                            }
                        }
                    }
                }
            }

            replaysDeferred.await().apply {
                if (this == null) {
                    replayFetchStatus.postValue(FetchStatus.ERROR)
                } else {
                    when (this.items) {
                        emptyList<Entity>() -> {
                            replayFetchStatus.postValue(FetchStatus.NO_RESULTS)
                        }

                        else -> {
                            replays.postValue(this.items.toList())
                            replayFetchStatus.postValue(FetchStatus.SUCCESS)
                        }
                    }
                }
            }

            recentlyPlayedDeferred.await().apply {
                _recentlyPlayed.value = this
            }
        }
        listenForRecentlyPlayedCreatedJob.start()
        listenForRecentlyPlayedUpdatedJob.start()
    }

    override fun onCleared() {
        super.onCleared()
        listenForRecentlyPlayedCreatedJob.cancel()
        listenForRecentlyPlayedUpdatedJob.cancel()
    }
}
