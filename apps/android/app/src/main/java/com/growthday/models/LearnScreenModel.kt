package com.growthday.models

import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.api.graphql.model.ModelQuery
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.amplifyframework.datastore.generated.model.SocialProof
import com.growthday.domain.repository.RecentlyPlayedRepository
import com.growthday.services.api.FetchStatus
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.queries.listEntitiesByType
import com.growthday.services.api.requests.listChallenges
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class LearnScreenModel @Inject constructor(
    private val recentlyPlayedRepository: RecentlyPlayedRepository
) : ViewModel() {
    val recentlyPlayed: StateFlow<List<RecentlyPlayed>?> = recentlyPlayedRepository.items
    val courses = MutableLiveData(emptyList<Entity>())
    val replays = MutableLiveData(emptyList<Entity>())
    val challenges = MutableLiveData(emptyList<ChallengeWithProof>())
    val courseFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)
    val replayFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)
    val challengesFetchStatus = MutableLiveData(FetchStatus.LOADING_DATA)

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


    private suspend fun getSocialProof(parentId: String): SocialProof? =
        GrowthDayAPI.query(ModelQuery[SocialProof::class.java, parentId])
}
