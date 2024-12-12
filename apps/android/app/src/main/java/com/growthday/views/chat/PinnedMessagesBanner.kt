package com.growthday.views.chat

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.PushPin
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.core.text.HtmlCompat
import com.growthday.R
import com.growthday.models.ChatMessage
import com.growthday.styles.DayBreak
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.cleanParagraphTags

@Composable
fun PinnedMessagesBanner(
    pinnedMessages: List<ChatMessage>,
) {
    var isExpanded by remember { mutableStateOf(false) }
    Surface(
        modifier = Modifier.fillMaxWidth(),
        color = DayBreak,
        shadowElevation = 2.dp
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
        ) {
            BannerHeader(
                pinnedMessagesCount = pinnedMessages.size,
                isExpanded = isExpanded,
                onToggleExpand = { isExpanded = !isExpanded }
            )

            AnimatedVisibility(
                visible = isExpanded,
                enter = expandVertically(),
                exit = shrinkVertically()
            ) {
                MessagesScrollView(pinnedMessages = pinnedMessages)
            }
        }
    }
}

@Composable
private fun BannerHeader(
    pinnedMessagesCount: Int,
    isExpanded: Boolean,
    onToggleExpand: () -> Unit,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 8.dp, horizontal = 24.dp)
            .clickable { onToggleExpand() },
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Row(
            verticalAlignment = androidx.compose.ui.Alignment.CenterVertically
        ) {
            Icon(
                imageVector = Icons.Default.PushPin,
                contentDescription = "pin icon",
                tint = Color.White,
                modifier = Modifier.rotate(45f)
            )
            Text(
                text = "$pinnedMessagesCount",
                color = Color.White,
                modifier = Modifier.padding(start = 8.dp)
            )
        }
        Text(
            text = if (isExpanded) {
                stringResource(R.string.view_less)
            } else {
                stringResource(R.string.view_pinned_messages)
            },
            color = Color.White,
            modifier = Modifier.padding(end = 8.dp)
        )

        Icon(
            imageVector = if (isExpanded) {
                Icons.Default.ExpandLess
            } else {
                Icons.Default.ExpandMore
            },
            contentDescription = null,
            tint = Color.White
        )
    }
}

@Composable
private fun MessagesScrollView(pinnedMessages: List<ChatMessage>) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(Color(0xFFFFF5EC))
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 6.dp)
    ) {
        pinnedMessages.forEach { message ->
            Column(
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = HtmlCompat.fromHtml(
                        message.content.cleanParagraphTags(),
                        HtmlCompat.FROM_HTML_MODE_COMPACT
                    ).toString(),
                    style = typography(TextVariant.BodySmall),
                    color = Color.Black.copy(alpha = 0.7f),
                    modifier = Modifier.padding(10.dp)
                )
                HorizontalDivider(color = DayBreak.copy(alpha = 0.2f))
            }
        }
    }
}
