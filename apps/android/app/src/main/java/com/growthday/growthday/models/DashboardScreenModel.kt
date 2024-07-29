package com.growthday.growthday.models

import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.growthday.services.api.queries.listEntitiesByType
import kotlinx.coroutines.launch

class DashboardScreenModel : ViewModel() {
    val dailyFire = MutableLiveData<Entity?>(null)
    val featuredVideo = MutableLiveData<Entity?>(null)

    init {
        viewModelScope.launch {
            val dailyFires = listEntitiesByType(EntityType.DAILYFIRE, 5)
            val count = dailyFires?.items?.count()

            if (count != null && count > 0) {
                dailyFires.items.first().let {
                    dailyFire.postValue(it)
                }
            }
        }
        viewModelScope.launch {
            val featuredVideos = listEntitiesByType(EntityType.FEATURED_VIDEO, 5)
            val count = featuredVideos?.items?.count()

            if (count != null && count > 0) {
                featuredVideos.items.first().let {
                    featuredVideo.postValue(it)
                }
            }
        }
    }
}
