package com.growthday.views.community

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.growthday.models.CommunityFeedListViewModel
import com.growthday.models.FeedItem
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.views.LocalPaywallProviderModel
import kotlinx.coroutines.launch

@Composable
fun CommunityFeedCard(
    item: FeedItem,
    viewModel: CommunityFeedListViewModel,
    onNavigateToDetail: (FeedItem) -> Unit,
) {
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    val player = rememberPlayerViewModel()
    val paywallModel = LocalPaywallProviderModel.current

    Column(
        modifier = Modifier
            .background(MaterialTheme.colorScheme.background)
            .clickable { onNavigateToDetail(item) }
    ) {
        Box(modifier = Modifier.padding(16.dp)) {
            CommunityFeedCardHeader(item = item, viewModel = viewModel)
        }

        Box(modifier = Modifier.padding(horizontal = 16.dp)) {
            CommunityFeedEntityDetails(
                item = item,
                navigateToEntity = {
                    scope.launch {
                        viewModel.navigateToEntity(
                            entityId = item.communityItem?.entityInfo?.entityId,
                            player = player,
                            context = context,
                            paywallProvider = paywallModel
                        )
                    }
                }
            )
        }

        Box(modifier = Modifier.padding(16.dp)) {
            CommunityFeedComment(item = item.communityItem)
        }

        HorizontalDivider(
            thickness = 1.dp,
            color = MaterialTheme.colorScheme.tertiary.copy(alpha = 0.6f),
        )

        CommunityFeedItemActions(
            item = item,
            navigateToEntity = {
                scope.launch {
                    viewModel.navigateToEntity(
                        entityId = item.communityItem?.entityInfo?.entityId,
                        player = player,
                        context = context,
                        paywallProvider = paywallModel
                    )
                }
            },
            navigateToDetails = onNavigateToDetail,
            likeComment = viewModel::likeComment,
            unLikeComment = viewModel::unlikeComment
        )

        HorizontalDivider(
            thickness = 8.dp,
            color = MaterialTheme.colorScheme.surfaceContainerLow
        )
    }
}
