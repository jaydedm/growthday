package com.growthday.growthday.models

import androidx.lifecycle.MutableLiveData
import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.growthday.growthday.models.data.Course
import com.growthday.growthday.models.data.Entity
import com.growthday.growthday.models.data.FetchStatus
import com.growthday.growthday.models.data.Replay
import com.growthday.growthday.services.api.GrowthDayAPI
import com.growthday.growthday.services.api.requests.getBrowseContent

class LearnScreenModel {
    val courses = MutableLiveData(emptyList<Course>())
    val replays = MutableLiveData(emptyList<Replay>())
    val status = MutableLiveData(FetchStatus.LOADING_DATA)
    val courseFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)
    val replayFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)

    suspend fun initialize() {
        GrowthDayAPI.query(getBrowseContent()).apply {
            if (this == null) {
                courseFetchStatus.postValue(FetchStatus.ERROR)
                replayFetchStatus.postValue(FetchStatus.ERROR)
            } else {
                courses.let {
                    when(it) {
                        emptyList<Entity>() -> {
                            courseFetchStatus.postValue(FetchStatus.NO_RESULTS)
                        }
                        else -> {
                            this@LearnScreenModel.courses.postValue(
                                it.map { entity ->  Course(entity) }
                            )
                            courseFetchStatus.postValue(FetchStatus.SUCCESS)
                        }
                    }
                }
                replays.let {
                    when(it) {
                        emptyList<Entity>() -> {
                            replayFetchStatus.postValue(FetchStatus.NO_RESULTS)
                        }
                        else -> {
                            this@LearnScreenModel.replays.postValue(
                                it.map { entity ->  Replay(entity) }
                            )
                            replayFetchStatus.postValue(FetchStatus.SUCCESS)
                        }
                    }
                }
            }
        }
    }
}
