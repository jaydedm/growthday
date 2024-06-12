package com.growthday.growthday.models

import androidx.lifecycle.MutableLiveData
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.growthday.services.api.FetchStatus
import com.growthday.growthday.services.api.GrowthDayAPI
import com.growthday.growthday.services.api.queries.listEntitiesByType
import com.growthday.growthday.services.api.queries.listUserRecentlyPlayed
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope

class LearnScreenModel {
    val courses = MutableLiveData(emptyList<Entity>())
    val replays = MutableLiveData(emptyList<Entity>())
//    val recentlyPlayed = MutableLiveData(emptyList<Entity>())
    val courseFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)
    val replayFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)
//    val recentlyPlayedFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)

    suspend fun initialize() = coroutineScope {
        val coursesDeferred = async { listEntitiesByType(EntityType.COURSE, 20) }
        val replaysDeferred = async { listEntitiesByType(EntityType.REPLAY, 20) }
//        val recentlyPlayedDeferred = async { listUserRecentlyPlayed(20) }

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

//        recentlyPlayedDeferred.await().apply {
//            println(this)
//        }
    }
}
