package com.growthday.models

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.api.graphql.model.ModelQuery
import com.amplifyframework.datastore.generated.model.SocialProof
import com.growthday.services.DataDogService
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.requests.SocialProofRequests.onUpdate
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

class ViewerCountViewModel : ViewModel() {
    val viewerCount = MutableStateFlow(0)

    private var onUpdateSubscriptionJob: Job? = null
    private var onUpdateSubscriptionState by mutableStateOf(SubscriptionConnectionState.DISCONNECTED)

    fun loadViewerCount(parentId: String) {
        viewModelScope.launch {
            getSocialProof(parentId)?.viewerCount?.let {
                updateViewerCount(it)
            }
        }
    }

    private suspend fun getSocialProof(parentId: String?): SocialProof? = parentId?.let {
        GrowthDayAPI.query(ModelQuery[SocialProof::class.java, parentId])
    }

    fun subscribe(parentId: String) {
        if (onUpdateSubscriptionState != SubscriptionConnectionState.DISCONNECTED) return

        onUpdateSubscriptionJob?.cancel()
        onUpdateSubscriptionJob = viewModelScope.launch {
            GrowthDayAPI.subscribe(onUpdate(parentId))
                ?.catch { e ->
                    DataDogService.logException(
                        message = "ViewerCountViewModel - Failed to process Update subscription event",
                        throwable = e
                    )
                }
                ?.collect { event ->
                    event.data?.let { result ->
                        result.viewerCount?.let {
                            updateViewerCount(it)
                        }
                    }
                }
        }
    }

    private fun updateViewerCount(count: Int) {
        viewerCount.update { count }
    }
}
