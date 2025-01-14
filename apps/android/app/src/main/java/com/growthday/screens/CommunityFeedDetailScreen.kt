package com.growthday.screens

import androidx.activity.ComponentActivity
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.growthday.R
import com.growthday.models.CommunityFeedListViewModel
import com.growthday.models.FeedItem
import com.growthday.models.SubscriptionConnectionState
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.navigation.LocalAuthNavController
import com.growthday.services.DataDogService
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.requests.onCommentUpdateSubscriptionById
import com.growthday.views.LocalPaywallProviderModel
import com.growthday.views.comments.RepliesListView
import com.growthday.views.community.CommunityFeedCardHeader
import com.growthday.views.community.CommunityFeedComment
import com.growthday.views.community.CommunityFeedEntityDetails
import com.growthday.views.community.CommunityFeedItemActions
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CommunityFeedDetailScreen() {
    val viewModel =
        hiltViewModel<CommunityFeedListViewModel>(LocalContext.current as ComponentActivity)

    val item by viewModel.communityItem.collectAsState()

    val communityItem = item?.communityItem
    var content by remember { mutableStateOf(communityItem?.content.orEmpty()) }
    var likesCount by remember { mutableIntStateOf(communityItem?.likesCount ?: 0) }
    var commentsCount by remember { mutableIntStateOf(communityItem?.commentsCount ?: 0) }
    var onCommentUpdateSubscriptionState by remember { mutableStateOf(SubscriptionConnectionState.DISCONNECTED) }
    val paywallProvider = LocalPaywallProviderModel.current
    val coroutineScope = rememberCoroutineScope()
    val context = LocalContext.current
    val player = rememberPlayerViewModel()
    val authNavController = LocalAuthNavController.current

    LaunchedEffect(communityItem?.commentId) {
        if (communityItem?.commentId?.isNotEmpty() == true && onCommentUpdateSubscriptionState == SubscriptionConnectionState.DISCONNECTED) {
            onCommentUpdateSubscriptionState = SubscriptionConnectionState.CONNECTED

            GrowthDayAPI.subscribe(request = onCommentUpdateSubscriptionById(communityItem.commentId.orEmpty()))
                ?.catch { e ->
                    DataDogService.logException(
                        message = "CommunityFeedDetailScreen - Failed to process Update subscription event",
                        throwable = e
                    )
                }
                ?.collect { event ->
                    val updatedComment = event.data
                    content = updatedComment.content
                    likesCount = updatedComment.likesCount ?: likesCount
                    commentsCount = updatedComment.commentsCount ?: commentsCount
                }
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            onCommentUpdateSubscriptionState = SubscriptionConnectionState.DISCONNECTED
        }
    }

    val updatedItem = remember(content, likesCount, commentsCount) {
        FeedItem(
            communityItem = communityItem?.copyOfBuilder()
                ?.content(content)
                ?.likesCount(likesCount)
                ?.commentsCount(commentsCount)
                ?.build(),
            isLiked = item?.isLiked
        )
    }

    updatedItem?.let {
        Scaffold(
            topBar = {
                Row(
                    modifier = Modifier
                        .height(44.dp)
                        .fillMaxWidth()
                ) {
                    IconButton(onClick = { authNavController.popBackStack() }) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = stringResource(R.string.back),
                            tint = MaterialTheme.colorScheme.onBackground,
                        )
                    }
                }
            }
        ) { paddingValues ->
            Column(
                modifier = Modifier
                    .padding(top = paddingValues.calculateTopPadding())
                    .fillMaxSize()
                    .imePadding()
            ) {
                Column(modifier = Modifier.verticalScroll(rememberScrollState())) {
                    Box(modifier = Modifier.padding(16.dp)) {
                        CommunityFeedCardHeader(item = updatedItem, viewModel = viewModel)
                    }

                    Box(modifier = Modifier.padding(horizontal = 16.dp)) {
                        CommunityFeedEntityDetails(
                            item = updatedItem,
                            navigateToEntity = {
                                coroutineScope.launch {
                                    viewModel.navigateToEntity(
                                        entityId = updatedItem.communityItem?.entityInfo?.entityId,
                                        player = player,
                                        context = context,
                                        paywallProvider = paywallProvider
                                    )
                                }
                            }
                        )
                    }

                    Box(modifier = Modifier.padding(16.dp)) {
                        CommunityFeedComment(item = updatedItem.communityItem)
                    }

                    HorizontalDivider()

                    CommunityFeedItemActions(
                        item = updatedItem,
                        navigateToEntity = {
                            coroutineScope.launch {
                                viewModel.navigateToEntity(
                                    entityId = updatedItem.communityItem?.entityInfo?.entityId,
                                    player = player,
                                    context = context,
                                    paywallProvider = paywallProvider
                                )
                            }
                        },
                        navigateToDetails = {},
                        isReply = true,
                        likeComment = viewModel::likeComment,
                        unLikeComment = viewModel::unlikeComment
                    )

                    HorizontalDivider()
                }

                RepliesListView(
                    parentId = updatedItem.communityItem?.commentId.orEmpty(),
                    threadId = updatedItem.communityItem?.parentId.orEmpty(),
                    showImagePicker = false,
                    profileId = viewModel.selfPublicProfileId,
                    avatar = viewModel.userAvatar,
                    navigateToPublicProfile = {}
                )
            }
        }
    }
}
