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

    init {
        viewModelScope.launch {
            listEntitiesByType(EntityType.DAILYFIRE, 5)?.first()?.let {
                dailyFire.postValue(it)
            }
        }
    }
}
