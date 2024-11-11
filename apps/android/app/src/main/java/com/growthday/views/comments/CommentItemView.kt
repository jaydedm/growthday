package com.growthday.views.comments

import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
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
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.CommentLike
import com.amplifyframework.datastore.generated.model.CommentParentType
import com.growthday.R
import com.growthday.models.CommentItem
import com.growthday.services.api.requests.listCommentLikeByCommentIdAndUserProfileId
import com.growthday.styles.DayBreak
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Formatters.howLongAgo
import com.growthday.utils.HtmlTextComponent
import com.growthday.views.ProfileImageComponent
import kotlinx.coroutines.launch

@Composable
fun CommentItemView(
    comment: CommentItem,
    onLongPress: () -> Unit,
    onReplySelected: (String) -> Unit,
    navigateToPublicProfile: (String) -> Unit,
    onLikeComment: (CommentItem) -> Unit,
    onUnLikeComment: (String) -> Unit,
    showReplies: Boolean
) {
    val coroutineScope = rememberCoroutineScope()
    var commentLike by remember { mutableStateOf<CommentLike?>(null) }
    var likesCount by remember { mutableIntStateOf(0) }
    var isLiked by remember { mutableStateOf(false) }

    LaunchedEffect(comment.id) {
        likesCount = comment.likesCount ?: 0

        val response = listCommentLikeByCommentIdAndUserProfileId(commentId = comment.id)
        commentLike = response?.firstOrNull()
        isLiked = commentLike != null
    }

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(8.dp)
            .pointerInput(Unit) {
                detectTapGestures(onLongPress = { onLongPress() })
            }
    ) {
        Box(
            modifier = Modifier.clickable {
                comment.author?.owner?.let {
                    navigateToPublicProfile(it)
                }
            }
        ) {
            ProfileImageComponent(comment.author?.profileImage?.url, 36)
        }

        Spacer(modifier = Modifier.width(8.dp))

        Column(modifier = Modifier.weight(1f)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = comment.author?.displayName.takeIf { !it.isNullOrEmpty() }
                        ?: stringResource(R.string.guest),
                    style = typography(textVariant = TextVariant.SubHeading2),
                    color = MaterialTheme.colorScheme.onBackground
                )
                Text(
                    text = howLongAgo(comment.createdAt),
                    style = typography(textVariant = TextVariant.Caption),
                    color = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.6f),
                )
            }
            Spacer(modifier = Modifier.height(4.dp))

            HtmlTextComponent(html = comment.content)

            val hasImage = !comment.images.isNullOrEmpty()

            if (hasImage) {
                Row(Modifier.offset(y = (-20).dp)) {
                    CommentImagePickerRow(
                        size = 150,
                        imageInputs = comment.images!!,
                        showDelete = false
                    )
                }
            }

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .then(
                        if (hasImage) {
                            Modifier
                        } else {
                            Modifier.offset(y = (-20).dp)
                        }
                    ),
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
                        contentDescription = "Like",
                        tint = DayBreak,
                        modifier = Modifier
                            .width(20.dp)
                            .clickable {
                                coroutineScope.launch {
                                    if (isLiked) {
                                        onUnLikeComment(comment.id)
                                        likesCount = maxOf(0, likesCount - 1)
                                        isLiked = false
                                    } else {
                                        onLikeComment(comment)
                                        likesCount++
                                        isLiked = true
                                    }
                                }
                            }
                    )
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(
                        text = "$likesCount",
                        style = typography(textVariant = TextVariant.Caption),
                        color = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.6f)
                    )
                }

                if (comment.parentType != CommentParentType.COMMENT && showReplies) {
                    Text(
                        text = replyText(comment.commentsCount),
                        style = typography(textVariant = TextVariant.Caption),
                        color = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.6f),
                        modifier = Modifier.clickable {
                            onReplySelected(comment.id)
                        }
                    )
                }
            }
        }
    }
}

@Composable
private fun replyText(count: Int?): String = when (count) {
    null, 0 -> stringResource(R.string.reply)
    1 -> stringResource(R.string.one_reply)
    else -> stringResource(R.string.replies_format, count)
}
