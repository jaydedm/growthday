package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import aws.smithy.kotlin.runtime.time.Instant
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.EventRsvpParentType
import com.growthday.models.state.RSVPActionState
import com.growthday.services.api.requests.createEventRsvp
import com.growthday.services.api.requests.getEventRsvp
import com.growthday.services.api.requests.searchExploreMeetups
import com.growthday.services.api.requests.searchHostingMeetups
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.Job
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class CommunityMeetupListViewModel @Inject constructor() : ViewModel() {

    val rsvpState = MutableStateFlow<RSVPActionState>(RSVPActionState.Idle)

    private val _isExploreLoading = MutableStateFlow(true)
    val isExploreLoading: StateFlow<Boolean> = _isExploreLoading

    private val _isExploreLoadingMore = MutableStateFlow(false)
    val isExploreLoadingMore: StateFlow<Boolean> = _isExploreLoadingMore

    private val _isHostingLoading = MutableStateFlow(true)
    val isHostingLoading: StateFlow<Boolean> = _isHostingLoading

    private val _isHostingLoadingMore = MutableStateFlow(false)
    val isHostingLoadingMore: StateFlow<Boolean> = _isHostingLoadingMore

    private val _exploreItems = MutableStateFlow<List<MeetupDetails>>(emptyList())
    val exploreItems: StateFlow<List<MeetupDetails>> = _exploreItems

    private val _hostingItems = MutableStateFlow<List<MeetupDetails>>(emptyList())
    val hostingItems: StateFlow<List<MeetupDetails>> = _hostingItems

    private val explorePageSize: Int = 10
    private var isFetchingExplore: Boolean = false
    private var hasMoreDataExplore = true
    private var exploreCurrentFrom: Int = 0

    private val hostingPageSize: Int = 10
    private var isFetchingHosting: Boolean = false
    private var hasMoreDataHosting = true
    private var hostingCurrentFrom: Int = 0

    private var exploreJob: Job? = null
    private var hostingJob: Job? = null

    private fun resetState() {
        _exploreItems.value = emptyList()
        hasMoreDataExplore = true
        _isExploreLoading.value = true
        exploreCurrentFrom = 0

        _hostingItems.value = emptyList()
        hasMoreDataHosting = true
        _isHostingLoading.value = true
        hostingCurrentFrom = 0
    }

    fun initialize() {
        resetState()
        loadExplore()
        loadHosting()
    }

    fun loadExplore() {
        if (isFetchingExplore || !hasMoreDataExplore) return

        exploreJob?.cancel()
        exploreJob = viewModelScope.launch {
            isFetchingExplore = true
            _isExploreLoadingMore.value = true

            val response = searchExploreMeetups(
                from = exploreCurrentFrom,
                size = explorePageSize
            )

            if (response.isNotEmpty()) {
                _exploreItems.value += response.map { meetup ->
                    async {
                        MeetupDetails(
                            meetup = meetup,
                            hasRsvp = getEventRsvp(meetup.slugId) != null
                        )
                    }
                }.awaitAll()

                if (response.size < explorePageSize) {
                    hasMoreDataExplore = false
                } else {
                    exploreCurrentFrom += explorePageSize
                }
                _isExploreLoading.value = false
            } else {
                hasMoreDataExplore = false
                _isExploreLoading.value = false
            }

            isFetchingExplore = false
            _isExploreLoadingMore.value = false
        }
    }

    fun loadHosting() {
        if (isFetchingHosting || !hasMoreDataHosting) return

        hostingJob?.cancel()
        hostingJob = viewModelScope.launch {
            isFetchingHosting = true
            _isHostingLoadingMore.value = true

            val response = searchHostingMeetups(
                from = hostingCurrentFrom,
                size = hostingPageSize
            )

            if (response.isNotEmpty()) {
                _hostingItems.value += response.map { MeetupDetails(it) }

                if (response.size < hostingPageSize) {
                    hasMoreDataHosting = false
                } else {
                    hostingCurrentFrom += hostingPageSize
                }
                _isHostingLoading.value = false
            } else {
                hasMoreDataHosting = false
                _isHostingLoading.value = false
            }

            isFetchingHosting = false
            _isHostingLoadingMore.value = false
        }
    }

    fun onCreateRSVP(meetup: Meetup) {
        viewModelScope.launch {
            createEventRsvp(
                createdAt = Temporal.DateTime(Instant.now().toString()).format(),
                parentType = EventRsvpParentType.MEETUP.name,
                parentId = meetup.slugId,
                eventStartTime = meetup.startTime?.format().orEmpty(),
                meetupId = meetup.slugId
            )?.let {
                val index = _exploreItems.value.indexOfFirst { it.meetup.slugId == meetup.slugId }
                if (index != -1) {
                    _exploreItems.update { currentList ->
                        val updatedMeetupDetails = currentList[index].copy(
                            hasRsvp = true,
                            meetup = meetup.copy(
                                rsvpCount = (meetup.rsvpCount ?: 0).plus(RSVP_COUNT),
                            )
                        )
                        currentList.toMutableList().apply {
                            this[index] = updatedMeetupDetails
                        }
                    }
                }
                rsvpState.value = RSVPActionState.ShowGuidelines(meetup)
            } ?: run {
                rsvpState.value = RSVPActionState.Error
            }
        }
    }

    fun reset() {
        rsvpState.value = RSVPActionState.Idle
    }

    companion object {
        private const val RSVP_COUNT = 1
    }
}


