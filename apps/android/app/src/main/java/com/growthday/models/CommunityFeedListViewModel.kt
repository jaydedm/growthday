package com.growthday.models

import android.content.Context
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.datastore.generated.model.CommunityItem
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.domain.usecase.GetUserProfileUseCase
import com.growthday.extensions.ActionContext
import com.growthday.extensions.act
import com.growthday.extensions.actDailyFire
import com.growthday.models.mediaPlayer.MediaPlayerViewModel
import com.growthday.services.api.queries.getEntity
import com.growthday.services.api.requests.createCommentLike
import com.growthday.services.api.requests.deleteCommentById
import com.growthday.services.api.requests.deleteCommentLike
import com.growthday.services.api.requests.listCommentLikeByCommentIdAndUserProfileId
import com.growthday.services.api.requests.listCommunityFeedType
import com.growthday.services.api.requests.removeCdnImage
import com.growthday.services.api.requests.updateComment
import com.growthday.services.api.response.Response
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.Job
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject
import kotlin.math.max

@HiltViewModel
class CommunityFeedListViewModel @Inject constructor(
    private val getUserProfileUseCase: GetUserProfileUseCase
) : ViewModel() {

    private val _communityItems = MutableStateFlow<List<FeedItem>>(emptyList())
    val communityItems: StateFlow<List<FeedItem>> = _communityItems

    private val _isLoading = MutableStateFlow(true)
    val isLoading: StateFlow<Boolean> = _isLoading

    private val _isLoadingMore = MutableStateFlow(false)
    val isLoadingMore: StateFlow<Boolean> = _isLoadingMore

    private val _communityItem = MutableStateFlow<FeedItem?>(null)
    val communityItem: StateFlow<FeedItem?> = _communityItem

    var query: String = ""
    var owner: String? = null
    private var limit: Int = 10
    private var isFetching = false
    private var hasMoreData = true
    private var nextToken: String? = null
    var selfPublicProfileId: String = ""
    var userAvatar: String = ""

    private var currentJob: Job? = null

    private fun resetState() {
        _communityItems.value = emptyList()
        hasMoreData = true
        _isLoading.value = true
        nextToken = null
    }

    fun initialize() {
        viewModelScope.launch {
            getUserProfileUseCase.invoke().collect { response ->
                if (response is Response.Success) {
                    selfPublicProfileId = response.data.publicProfileId
                    userAvatar = response.data.profileImage.url
                }
            }
        }

        resetState()
        loadCommunityItems()
    }

    fun loadCommunityItems() {
        if (isFetching || !hasMoreData) return

        currentJob?.cancel()
        currentJob = viewModelScope.launch {
            isFetching = true
            _isLoadingMore.value = true

            val response = listCommunityFeedType(
                limit = limit,
                nextToken = nextToken
            )

            response?.let {
                val items = it.items
                val likedStatuses = items.map { item ->
                    async { item.commentId to isLiked(item.commentId) }
                }.awaitAll().toMap()

                _communityItems.value += items.map { item ->
                    FeedItem(
                        communityItem = item,
                        isLiked = likedStatuses[item.commentId] ?: false
                    )
                }
                nextToken = it.nextToken
                hasMoreData = nextToken != null
                _isLoading.value = false
            } ?: run {
                hasMoreData = false
            }

            isFetching = false
            _isLoadingMore.value = false
        }
    }

    private suspend fun isLiked(commentId: String): Boolean {
        val response = listCommentLikeByCommentIdAndUserProfileId(commentId)
        return response?.firstOrNull() != null
    }

    fun likeComment(item: CommunityItem?) {
        viewModelScope.launch {
            createCommentLike(
                commentId = item?.commentId.orEmpty(),
                threadId = item?.parentId ?: item?.commentId.orEmpty()
            )?.let {
                _communityItems.value = _communityItems.value.map { existingItem ->
                    val communityItem = existingItem.communityItem
                    if (communityItem?.commentId == item?.commentId) {
                        val updatedCommunityItem = communityItem?.copyOfBuilder()
                            ?.likesCount((communityItem.likesCount ?: 0) + 1)
                            ?.build()
                        FeedItem(communityItem = updatedCommunityItem, isLiked = true)
                    } else {
                        existingItem
                    }
                }
            }
        }
    }

    fun unlikeComment(id: String) {
        viewModelScope.launch {
            deleteCommentLike(id)?.let {
                _communityItems.value = _communityItems.value.map { existingItem ->
                    val communityItem = existingItem.communityItem
                    if (communityItem?.commentId == id) {
                        val updatedCommunityItem = communityItem.copyOfBuilder()
                            .likesCount(max((communityItem.likesCount ?: 0) - 1, 0))
                            .build()
                        FeedItem(communityItem = updatedCommunityItem, isLiked = false)
                    } else {
                        existingItem
                    }
                }
            }
        }
    }

    fun deleteCommentImage(item: CommunityItem?) {
        viewModelScope.launch {
            item?.images?.firstOrNull()?.cdnId?.let { cdnId ->
                removeCdnImage(cdnId)?.let {
                    editComment(item.copyOfBuilder().images(emptyList()).build())
                }
            }
        }
    }

    fun editComment(item: CommunityItem?) {
        viewModelScope.launch {
            updateComment(
                id = item?.commentId.orEmpty(),
                content = item?.content.orEmpty(),
                imageInputs = item?.images
            )?.let { response ->
                val currentItems = _communityItems.value.toMutableList()
                val index = currentItems.indexOfFirst {
                    it.communityItem?.commentId == item?.commentId
                }

                if (index != -1) {
                    val feedItem = currentItems[index]
                    val updatedItem = feedItem.communityItem?.copyOfBuilder()
                        ?.content(response.content)
                        ?.images(response.images ?: emptyList())
                        ?.build()

                    currentItems[index] = FeedItem(updatedItem, feedItem.isLiked)
                    _communityItems.value = currentItems
                }
            }
        }
    }

    fun deleteComment(id: String) {
        viewModelScope.launch {
            deleteCommentById(id)?.let {
                _communityItems.value = _communityItems.value.filterNot {
                    it.communityItem?.commentId == id
                }
            }
        }
    }

    fun navigateToEntity(
        entityId: String?,
        context: Context,
        player: MediaPlayerViewModel,
        paywallProvider: PaywallProviderViewModel,
    ) {
        currentJob?.cancel()
        currentJob = viewModelScope.launch {
            entityId?.let {
                val entity = getEntity(it) ?: return@launch
                when (entity.entityType) {
                    EntityType.REPLAY, EntityType.COURSE_LESSON, EntityType.COURSE, EntityType.FEATURED_VIDEO -> {
                        entity.act(
                            ActionContext(
                                playerModel = player,
                                appContext = context,
                                paywallProvider = paywallProvider
                            )
                        )
                    }

                    EntityType.DAILYFIRE -> {
                        entity.actDailyFire(
                            ActionContext(
                                playerModel = player,
                                appContext = context,
                                paywallProvider = paywallProvider
                            )
                        )
                    }

                    EntityType.CHALLENGE -> {
                        /* Mike - Handle deeplink for challenge */
                    }

                    else -> println("Unable to play entity with type ${entity.entityType}")
                }
            }
        }
    }

    fun setItemToDetails(item: FeedItem) {
        _communityItem.value = item
    }
}
