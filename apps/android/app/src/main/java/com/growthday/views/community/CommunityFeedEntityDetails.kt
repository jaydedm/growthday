package com.growthday.views.community

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.amplifyframework.datastore.generated.model.CommunityItemEntityInfo
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.EntityType.CHALLENGE
import com.amplifyframework.datastore.generated.model.EntityType.CHALLENGE_TASK_ITEM
import com.amplifyframework.datastore.generated.model.EntityType.CHALLENGE_TASK_JOURNAL
import com.amplifyframework.datastore.generated.model.EntityType.CHALLENGE_TASK_SHARE
import com.amplifyframework.datastore.generated.model.EntityType.DAILYFIRE
import com.growthday.extensions.getThumbImageUrl
import com.growthday.models.FeedItem
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun CommunityFeedEntityDetails(
    item: FeedItem,
    navigateToEntity: () -> Unit,
) {
    val communityItem = item.communityItem
    communityItem?.entityInfo?.let { entityInfo ->
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clickable { navigateToEntity() }
        ) {
            when (EntityType.valueOf(entityInfo.entityType)) {
                DAILYFIRE -> DailyFireCard(entityInfo = entityInfo)

                CHALLENGE, CHALLENGE_TASK_ITEM, CHALLENGE_TASK_JOURNAL, CHALLENGE_TASK_SHARE -> {
                    ChallengeCard(entityInfo = entityInfo)
                }

                else -> MediaCard(entityInfo = entityInfo)
            }
        }
    }
}

@Composable
fun ChallengeCard(entityInfo: CommunityItemEntityInfo) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = entityInfo.title.orEmpty(),
            style = typography(TextVariant.Heading5),
            color = MaterialTheme.colorScheme.onSurface,
            maxLines = 2
        )
        Spacer(modifier = Modifier.weight(1f))
    }
}

@Composable
fun MediaCard(entityInfo: CommunityItemEntityInfo) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(8.dp))
            .border(
                width = 1.dp,
                color = MaterialTheme.colorScheme.tertiary.copy(alpha = 0.6f),
                shape = RoundedCornerShape(8.dp)
            )
            .padding(vertical = 12.dp)
            .padding(start = 12.dp, end = 24.dp)
    ) {
        entityInfo.getThumbImageUrl()?.let { imageUrl ->
            AsyncImage(
                model = imageUrl,
                contentDescription = entityInfo.title.orEmpty(),
                modifier = Modifier
                    .width(160.dp)
                    .height(90.dp)
                    .clip(RoundedCornerShape(8.dp)),
                contentScale = ContentScale.Crop
            )
        }

        Spacer(modifier = Modifier.width(12.dp))

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .align(Alignment.CenterVertically)
        ) {
            Text(
                text = entityInfo.title.orEmpty(),
                style = typography(textVariant = TextVariant.Heading5),
                color = MaterialTheme.colorScheme.onSurface,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@Composable
fun DailyFireCard(entityInfo: CommunityItemEntityInfo) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(8.dp))
            .background(
                brush = Brush.linearGradient(
                    colors = listOf(Color(0xFFD93A00), Color(0xFFFFA726)),
                )
            )
    ) {
        Column(
            modifier = Modifier.padding(18.dp)
        ) {
            Column {
                Row(verticalAlignment = Alignment.Top) {
                    Text(
                        text = "Daily Fire",
                        style = typography(TextVariant.Caption),
                        color = Color.White
                    )
                    Text(
                        text = "🔥",
                        style = typography(TextVariant.Caption),
                        color = Color.White
                    )
                }
                Text(
                    text = entityInfo.title.orEmpty(),
                    style = typography(textVariant = TextVariant.Heading5),
                    color = Color.White,
                    maxLines = 2
                )
            }
        }
    }
}
