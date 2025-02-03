package com.growthday.models

import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import aws.smithy.kotlin.runtime.time.Instant
import com.amplifyframework.api.graphql.model.ModelQuery
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.EventRsvpParentType
import com.amplifyframework.datastore.generated.model.GetRecommendationsRecommenderType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.amplifyframework.datastore.generated.model.SocialProof
import com.growthday.enums.Entitlement
import com.growthday.extensions.formatOrder
import com.growthday.models.state.EventRSVPState
import com.growthday.services.RevenueCatService
import com.growthday.services.api.FetchStatus
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.queries.Recommendation
import com.growthday.services.api.queries.SearchHit
import com.growthday.services.api.queries.browseEntities
import com.growthday.services.api.queries.browseEntityWithTagsByStartTime
import com.growthday.services.api.queries.getRecommendations
import com.growthday.services.api.requests.RecentlyPlayedRequests
import com.growthday.services.api.requests.createEventRsvp
import com.growthday.services.api.requests.getEventRsvp
import com.growthday.services.api.requests.listChallenges
import com.growthday.services.api.requests.listEvents
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class LearnScreenModel @Inject constructor() : ViewModel() {
    val recentlyPlayed = MutableLiveData(emptyList<RecentlyPlayed>())
    val courses = MutableLiveData(emptyList<SearchHit>())
    val replays = MutableLiveData(emptyList<SearchHit>())
    val topPicks = MutableLiveData(emptyList<Recommendation>())
    val trending = MutableLiveData(emptyList<Recommendation>())
    val popular = MutableLiveData(emptyList<Recommendation>())
    val challenges = MutableLiveData(emptyList<ChallengeWithProof>())
    val events = MutableLiveData(emptyList<Event>())
    val masterclass = MutableLiveData(emptyList<SearchHit>())
    val ultra = MutableLiveData(emptyList<SearchHit>())
    val chpc = MutableLiveData(emptyList<SearchHit>())

    val courseFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)
    val replayFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)
    val topPicksFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)
    val trendingFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)
    val popularFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)
    val challengesFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)
    val eventsFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)
    val masterclassFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)
    val ultraFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)
    val chpcFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)

    private val _eventRSVPStates = MutableStateFlow<Map<String, EventRSVPState>>(emptyMap())
    val eventRSVPStates: StateFlow<Map<String, EventRSVPState>> = _eventRSVPStates

    fun initialize() {
        fetchRecentlyPlayed()
        fetchCourses()
        fetchReplays()
        fetchMasterclass()
        fetchUltra()
        fetchChpc()
        fetchTopPicks()
        fetchTrendingNow()
        fetchMostPopular()
        fetchChallenges()
        fetchEvents()
    }

    private fun fetchEvents() {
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

    private fun fetchChallenges() {
        viewModelScope.launch {
            val combinedChallenges = mutableListOf<ChallengeWithProof>()

            listChallenges(limit = 20)?.let { result ->
                if (result.isNotEmpty()) {
                    coroutineScope {
                        result.map { challenge ->
                            async {
                                val days = challenge.children?.entities?.size ?: 0
                                val socialProof = async { getSocialProof(challenge.id) }

                                ChallengeWithProof(
                                    challenge = challenge,
                                    socialProof = socialProof.await(),
                                    days = days
                                )
                            }
                        }.awaitAll().forEach { challengeWithProof ->
                            combinedChallenges.add(challengeWithProof)
                        }
                    }
                    challenges.postValue(combinedChallenges)
                    challengesFetchStatus.postValue(FetchStatus.SUCCESS)
                } else {
                    challengesFetchStatus.postValue(FetchStatus.NO_RESULTS)
                }
            } ?: challengesFetchStatus.postValue(FetchStatus.ERROR)
        }
    }

    private fun fetchMostPopular() {
        viewModelScope.launch {
            getRecommendations(type = GetRecommendationsRecommenderType.MOST_POPULAR)?.let {
                when {
                    it.items.isEmpty() -> {
                        popularFetchStatus.postValue(FetchStatus.NO_RESULTS)
                    }

                    else -> {
                        popular.postValue(it.items.map { item ->
                            Recommendation(
                                item = item,
                                recommendationId = it.recommendationId
                            )
                        })
                        popularFetchStatus.postValue(FetchStatus.SUCCESS)
                    }
                }
            } ?: popularFetchStatus.postValue(FetchStatus.ERROR)
        }
    }

    private fun fetchTrendingNow() {
        viewModelScope.launch {
            getRecommendations(type = GetRecommendationsRecommenderType.TRENDING_NOW)?.let {
                when {
                    it.items.isEmpty() -> {
                        trendingFetchStatus.postValue(FetchStatus.NO_RESULTS)
                    }

                    else -> {
                        trending.postValue(it.items.map { item ->
                            Recommendation(
                                item = item,
                                recommendationId = it.recommendationId
                            )
                        })
                        trendingFetchStatus.postValue(FetchStatus.SUCCESS)
                    }
                }
            } ?: trendingFetchStatus.postValue(FetchStatus.ERROR)
        }
    }

    private fun fetchTopPicks() {
        viewModelScope.launch {
            getRecommendations(type = GetRecommendationsRecommenderType.TOP_PICKS)?.let {
                when {
                    it.items.isEmpty() -> {
                        topPicksFetchStatus.postValue(FetchStatus.NO_RESULTS)
                    }

                    else -> {
                        topPicks.postValue(it.items.map { item ->
                            Recommendation(
                                item = item,
                                recommendationId = it.recommendationId
                            )
                        })
                        topPicksFetchStatus.postValue(FetchStatus.SUCCESS)
                    }
                }
            } ?: topPicksFetchStatus.postValue(FetchStatus.ERROR)
        }
    }

    private fun fetchChpc() {
        viewModelScope.launch {
            val isChpcUser = RevenueCatService.hasValidEntitlement(Entitlement.anyChpc)
            if (isChpcUser) {
                browseEntityWithTagsByStartTime(
                    entityType = EntityType.COURSE,
                    tags = listOf("chpc"),
                    userEntitlements = RevenueCatService.getUserEntitlements().map { it.value }
                )?.let {
                    val searchHitList = it.hits
                    when {
                        searchHitList.isEmpty() -> {
                            println(it)
                            chpcFetchStatus.postValue(FetchStatus.NO_RESULTS)
                        }

                        else -> {
                            println(it)
                            chpc.postValue(searchHitList)
                            chpcFetchStatus.postValue(FetchStatus.SUCCESS)
                        }
                    }
                } ?: chpcFetchStatus.postValue(FetchStatus.ERROR)
            } else {
                chpcFetchStatus.postValue(FetchStatus.NO_RESULTS)
            }
        }
    }

    private fun fetchUltra() {
        viewModelScope.launch {
            browseEntityWithTagsByStartTime(
                entityType = EntityType.COURSE,
                tags = listOf("ultra"),
                userEntitlements = RevenueCatService.getUserEntitlements().map { it.value }
            )?.let {
                val searchHitList = it.hits
                when {
                    searchHitList.isEmpty() -> {
                        ultraFetchStatus.postValue(FetchStatus.NO_RESULTS)
                    }

                    else -> {
                        ultra.postValue(searchHitList)
                        ultraFetchStatus.postValue(FetchStatus.SUCCESS)
                    }
                }
            } ?: ultraFetchStatus.postValue(FetchStatus.ERROR)
        }
    }

    private fun fetchMasterclass() {
        viewModelScope.launch {
            browseEntityWithTagsByStartTime(
                entityType = EntityType.COURSE,
                tags = listOf("masterclass"),
                userEntitlements = RevenueCatService.getUserEntitlements().map { it.value }
            )?.let {
                val searchHitList = it.hits
                when {
                    searchHitList.isEmpty() -> {
                        masterclassFetchStatus.postValue(FetchStatus.NO_RESULTS)
                    }

                    else -> {
                        masterclass.postValue(searchHitList)
                        masterclassFetchStatus.postValue(FetchStatus.SUCCESS)
                    }
                }
            } ?: masterclassFetchStatus.postValue(FetchStatus.ERROR)
        }
    }

    private fun fetchReplays() {
        viewModelScope.launch {
            browseEntities(
                entityType = EntityType.REPLAY,
                sortField = "startTime"
            )?.let {
                val searchHitList = it.hits
                when {
                    searchHitList.isEmpty() -> {
                        replayFetchStatus.postValue(FetchStatus.NO_RESULTS)
                    }

                    else -> {
                        replays.postValue(
                            searchHitList.filter { item ->
                                item._source?.entityType != EntityType.EVENT
                            }
                        )
                        replayFetchStatus.postValue(FetchStatus.SUCCESS)
                    }
                }
            } ?: replayFetchStatus.postValue(FetchStatus.ERROR)
        }
    }

    private fun fetchCourses() {
        viewModelScope.launch {
            browseEntities(
                entityType = EntityType.COURSE,
                sortField = "publishAt"
            )?.let {
                val searchHitList = it.hits
                when {
                    searchHitList.isEmpty() -> {
                        courseFetchStatus.postValue(FetchStatus.NO_RESULTS)
                    }

                    else -> {
                        courses.postValue(searchHitList)
                        courseFetchStatus.postValue(FetchStatus.SUCCESS)
                    }
                }
            } ?: courseFetchStatus.postValue(FetchStatus.ERROR)
        }
    }

    private fun fetchRecentlyPlayed() {
        viewModelScope.launch {
            RecentlyPlayedRequests.listBy().let {
                recentlyPlayed.value = it
            }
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
                parentType = EventRsvpParentType.EVENT.name,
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

    private suspend fun getSocialProof(parentId: String): SocialProof? =
        GrowthDayAPI.query(ModelQuery[SocialProof::class.java, parentId])
}
