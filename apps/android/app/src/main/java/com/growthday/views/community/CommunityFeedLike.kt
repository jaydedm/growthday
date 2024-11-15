package com.growthday.views.community

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.amplifyframework.datastore.generated.model.CommentLike
import com.amplifyframework.datastore.generated.model.CommunityItem
import com.growthday.R
import com.growthday.services.api.requests.listCommentLikeByCommentIdAndUserProfileId
import com.growthday.styles.DayBreak
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import kotlinx.coroutines.launch

@Composable
fun CommunityFeedLike(
    item: CommunityItem,
    unLikeComment: (String) -> Unit,
    likeComment: (CommunityItem) -> Unit,
) {
    var commentLike by remember { mutableStateOf<CommentLike?>(null) }
    var likesCount by remember { mutableIntStateOf(item.likesCount ?: 0) }
    var isLiked by remember { mutableStateOf(false) }
    val coroutineScope = rememberCoroutineScope()

    LaunchedEffect(item.commentId) {
        likesCount = item.likesCount ?: 0

        val response = listCommentLikeByCommentIdAndUserProfileId(item.commentId)
        commentLike = response?.firstOrNull()
        isLiked = commentLike != null
    }

    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(24.dp)
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
        ) {
            val heartIcon = if (isLiked) {
                painterResource(R.drawable.ic_heart_filled)
            } else {
                painterResource(R.drawable.ic_heart_unfilled)
            }
            Icon(
                painter = heartIcon,
                contentDescription = stringResource(R.string.like),
                tint = DayBreak,
                modifier = Modifier
                    .width(20.dp)
                    .clickable {
                        coroutineScope.launch {
                            if (isLiked) {
                                unLikeComment(item.commentId)
                                likesCount = maxOf(0, likesCount - 1)
                                isLiked = false
                            } else {
                                likeComment(item)
                                likesCount++
                                isLiked = true
                            }
                        }
                    }
            )
            Spacer(modifier = Modifier.width(4.dp))
            Text(
                text = if (likesCount == 0) {
                    stringResource(R.string.like)
                } else {
                    "$likesCount"
                },
                style = typography(textVariant = TextVariant.BodySmall),
                color = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.6f)
            )
        }
    }
}
