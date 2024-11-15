package com.growthday.views.chat

import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.UserProfileBadges
import com.growthday.R
import com.growthday.models.ChatMessage
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Formatters.howLongAgo
import com.growthday.views.CHPCBadgeView
import com.growthday.views.MessageNameAndBadgeView
import com.growthday.views.ProfileImageComponent
import com.growthday.views.TeamBadgeView
import com.growthday.views.UltraBadgeView

@Composable
fun MessageItemView(message: ChatMessage, onLongPress: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(8.dp)
            .pointerInput(Unit) {
                detectTapGestures(onLongPress = { onLongPress() })
            }
    ) {
        ProfileImageComponent(message.author?.profileImage?.url, 36)

        Spacer(modifier = Modifier.width(8.dp))

        Column(modifier = Modifier.weight(1f)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                MessageNameAndBadgeView(
                    displayName = message.author?.displayName.takeIf { !it.isNullOrEmpty() } ?: stringResource(R.string.guest),
                    badges = message.author?.badges
                )
                Text(
                    text = message.createdAt?.let { howLongAgo(it) }.orEmpty(),
                    style = typography(textVariant = TextVariant.Caption),
                    color = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.6f),
                )
            }
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = message.content,
                style = typography(textVariant = TextVariant.BodySmall),
                color = MaterialTheme.colorScheme.onBackground
            )
        }
    }
}
