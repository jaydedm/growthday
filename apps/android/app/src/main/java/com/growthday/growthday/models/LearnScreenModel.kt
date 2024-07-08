package com.growthday.growthday.models

import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.growthday.services.api.FetchStatus
import com.growthday.growthday.services.api.queries.listEntitiesByType
import kotlinx.coroutines.launch

class LearnScreenModel : ViewModel() {
    val courses = MutableLiveData(emptyList<Entity>())
    val replays = MutableLiveData(emptyList<Entity>())
    val courseFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)
    val replayFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)

    init {
        viewModelScope.launch {
            listEntitiesByType(type = EntityType.COURSE, limit = 20)?.let {
                when {
                    it.items.toList().isEmpty() -> {
                        courseFetchStatus.postValue(FetchStatus.NO_RESULTS)
                    }

                    else -> {
                        courses.postValue(it.items.toList())
                        courseFetchStatus.postValue(FetchStatus.SUCCESS)
                    }
                }
            } ?: courseFetchStatus.postValue(FetchStatus.ERROR)
        }

        viewModelScope.launch {
            listEntitiesByType(type = EntityType.REPLAY, limit = 20)?.let {
                when {
                    it.items.toList().isEmpty() -> {
                        replayFetchStatus.postValue(FetchStatus.NO_RESULTS)
                    }

                    else -> {
                        replays.postValue(it.items.toList())
                        replayFetchStatus.postValue(FetchStatus.SUCCESS)
                    }
                }
            } ?: replayFetchStatus.postValue(FetchStatus.ERROR)
        }
    }
}
