package com.growthday.views.community

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material.ContentAlpha
import androidx.compose.material.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.CommunityItem
import com.growthday.R
import com.growthday.models.CommunityFeedListViewModel
import com.growthday.utils.Formatters
import com.growthday.views.ProfileImageComponent

@Composable
fun CommunityFeedCardHeader(item: CommunityItem, viewModel: CommunityFeedListViewModel) {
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
                url = item.profileImage?.url,
                dimension = 36,
            )

            Column(verticalArrangement = Arrangement.Center) {
                Text(
                    text = item.displayName.takeIf { !it.isNullOrEmpty() } ?: stringResource(R.string.guest),
                    style = MaterialTheme.typography.h6,
                    color = MaterialTheme.colors.onSurface.copy(alpha = ContentAlpha.medium),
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
            Text(
                text = Formatters.howLongAgo(item.createdAt),
                style = MaterialTheme.typography.caption,
                color = MaterialTheme.colors.onSurface.copy(alpha = ContentAlpha.medium)
            )
            CommunityFeedItemOptions(item = item, viewModel = viewModel)
        }
    }
}
