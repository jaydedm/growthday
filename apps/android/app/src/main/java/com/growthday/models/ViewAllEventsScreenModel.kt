package com.growthday.models

import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import aws.smithy.kotlin.runtime.time.Instant
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.EventRsvpParentType
import com.growthday.extensions.formatOrder
import com.growthday.models.state.EventRSVPState
import com.growthday.services.api.FetchStatus
import com.growthday.services.api.requests.createEventRsvp
import com.growthday.services.api.requests.getEventRsvp
import com.growthday.services.api.requests.listEvents
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class ViewAllEventsScreenModel : ViewModel() {

    val events = MutableLiveData(emptyList<Event>())
    val eventsFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)

    private val _eventRSVPStates = MutableStateFlow<Map<String, EventRSVPState>>(emptyMap())
    val eventRSVPStates: StateFlow<Map<String, EventRSVPState>> = _eventRSVPStates

    init {
        viewModelScope.launch {
            listEvents()?.let {
                when {
                    it.isEmpty() -> {
                        eventsFetchStatus.postValue(FetchStatus.NO_RESULTS)
                    }

                    else -> {
                        val eventList = it.formatOrder()

                        events.postValue(eventList)
                        eventsFetchStatus.postValue(FetchStatus.SUCCESS)

                        loadRSVPStatuses(eventList)
                    }
                }
            } ?: eventsFetchStatus.postValue(FetchStatus.ERROR)
        }
    }

    private fun loadRSVPStatuses(eventList: List<Event>) {
        eventList.forEach { event ->
            viewModelScope.launch {
                val rsvpStatus = getEventRsvp(event.id) != null
                updateEventRSVPState(event.id, rsvpStatus, isRSVPLoading = false)
            }
        }
    }

    fun rsvpEvent(event: Event) {
        updateEventRSVPState(event.id, isRSVPLoading = true)

        viewModelScope.launch {
            val response = createEventRsvp(
                createdAt = Temporal.DateTime(Instant.now().toString()).format(),
                parentType = EventRsvpParentType.MEETUP.name,
                socialProofId = event.id,
                parentId = event.id,
                eventStartTime = event.startTime?.format().orEmpty()
            )

            updateEventRSVPState(event.id, isRSVPed = response != null, isRSVPLoading = false)
        }
    }

    private fun updateEventRSVPState(
        eventId: String,
        isRSVPed: Boolean? = null,
        isRSVPLoading: Boolean = false,
    ) {
        val updatedStates = _eventRSVPStates.value.toMutableMap()
        val currentState = updatedStates[eventId]?.copy(
            isRSVPed = (isRSVPed ?: updatedStates[eventId]?.isRSVPed) == true,
            isRSVPLoading = isRSVPLoading
        ) ?: EventRSVPState(
            eventId = eventId,
            isRSVPed = isRSVPed ?: false,
            isRSVPLoading = isRSVPLoading
        )

        updatedStates[eventId] = currentState
        _eventRSVPStates.value = updatedStates.toMap()
    }
}
