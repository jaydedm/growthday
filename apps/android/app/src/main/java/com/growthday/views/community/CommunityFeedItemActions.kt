package com.growthday.views.community

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ChatBubbleOutline
import androidx.compose.material.icons.outlined.EmojiEvents
import androidx.compose.material.icons.outlined.PlayArrow
import androidx.compose.material.icons.outlined.Share
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.CommunityItem
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.EntityType.*
import com.growthday.R
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun CommunityFeedItemActions(
    item: CommunityItem,
    navigateToDetails: (CommunityItem) -> Unit,
    likeComment: (CommunityItem) -> Unit,
    unLikeComment: (String) -> Unit,
    navigateToEntity: () -> Unit,
    isReply: Boolean = false,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 24.dp, vertical = 16.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        CommunityFeedLike(
            item = item,
            likeComment = likeComment,
            unLikeComment = unLikeComment
        )

        Row {
            Icon(
                imageVector = Icons.Outlined.ChatBubbleOutline,
                contentDescription = stringResource(R.string.comment),
                tint = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.6f),
                modifier = Modifier
                    .size(20.dp)
                    .clickable(enabled = !isReply) {
                        navigateToDetails(item)
                    },
            )
            Spacer(modifier = Modifier.width(4.dp))
            Text(
                text = stringResource(R.string.comment),
                style = typography(textVariant = TextVariant.BodySmall),
                color = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.6f),
            )
        }

        item.entityInfo?.let { entity ->
            Row(modifier = Modifier.clickable { navigateToEntity() }) {
                val (icon, label) = when (EntityType.valueOf(entity.entityType)) {
                    DAILYFIRE -> {
                        Icons.Outlined.Share to stringResource(R.string.open_daily_fire)
                    }
                    CHALLENGE, CHALLENGE_TASK_ITEM, CHALLENGE_TASK_JOURNAL, CHALLENGE_TASK_SHARE -> {
                        Icons.Outlined.EmojiEvents to stringResource(R.string.join_challenge_label)
                    }
                    else -> {
                        Icons.Outlined.PlayArrow to stringResource(R.string.play)
                    }
                }

                Icon(
                    imageVector = icon,
                    contentDescription = label,
                    modifier = Modifier.size(20.dp),
                    tint = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.6f)
                )
                Spacer(modifier = Modifier.width(4.dp))
                Text(
                    text = label,
                    style = typography(textVariant = TextVariant.BodySmall),
                    color = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.6f)
                )
            }
        }
    }
}
