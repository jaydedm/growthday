package com.growthday.views.community

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.models.CommunityFeedListViewModel
import com.growthday.models.FeedItem
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Formatters
import com.growthday.views.ProfileImageComponent

@Composable
fun CommunityFeedCardHeader(item: FeedItem, viewModel: CommunityFeedListViewModel) {
    val communityItem = item.communityItem
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            ProfileImageComponent(
                url = communityItem?.profileImage?.url,
                dimension = 36,
            )

            Column(verticalArrangement = Arrangement.Center) {
                Text(
                    text = communityItem?.displayName.takeIf { !it.isNullOrEmpty() }
                        ?: stringResource(R.string.guest),
                    style = typography(TextVariant.Heading6),
                    color = MaterialTheme.colorScheme.onBackground,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.widthIn(max = 200.dp)
                )
            }
        }

        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            communityItem?.createdAt?.let {
                Text(
                    text = Formatters.howLongAgo(it),
                    style = typography(TextVariant.Caption),
                    color = MaterialTheme.colorScheme.tertiary,
                )
            }
            CommunityFeedItemOptions(item = communityItem, viewModel = viewModel)
        }
    }
}
