package com.growthday.views.community

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.material.MaterialTheme
import androidx.compose.material3.HorizontalDivider
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.CommunityItem
import com.growthday.models.CommunityFeedListViewModel
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import kotlinx.coroutines.launch

@Composable
fun CommunityFeedCard(
    item: CommunityItem,
    viewModel: CommunityFeedListViewModel,
    onNavigateToDetail: (CommunityItem) -> Unit,
) {
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    val player = rememberPlayerViewModel()

    Column(
        modifier = Modifier
            .padding(bottom = 8.dp)
            .background(MaterialTheme.colors.background)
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
                            entityId = item.entityInfo?.entityId,
                            player = player,
                            context = context
                        )
                    }
                }
            )
        }

        Box(modifier = Modifier.padding(16.dp)) {
            CommunityFeedComment(item = item)
        }

        HorizontalDivider(
            thickness = 1.dp,
            color = androidx.compose.material3.MaterialTheme.colorScheme.surface
        )

        CommunityFeedItemActions(
            item = item,
            navigateToEntity = {
                scope.launch {
                    viewModel.navigateToEntity(
                        entityId = item.entityInfo?.entityId,
                        player = player,
                        context = context
                    )
                }
            },
            navigateToDetails = onNavigateToDetail,
            likeComment = viewModel::likeComment,
            unLikeComment = viewModel::unlikeComment
        )
    }
}
