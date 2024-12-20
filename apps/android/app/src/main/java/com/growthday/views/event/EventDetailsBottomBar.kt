package com.growthday.views.event

import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.Share
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SheetState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.EntityLiveState
import com.growthday.R
import com.growthday.enums.Entitlement
import com.growthday.enums.OfferPlacement
import com.growthday.extensions.getStartsInMessage
import com.growthday.models.Event
import com.growthday.models.state.EventAction
import com.growthday.models.state.EventDetailsState
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.DynamicButton
import com.growthday.views.LocalPaywallProviderModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun EventDetailsBottomBar(
    context: Context,
    scope: CoroutineScope,
    notesSheetState: SheetState,
    attendingState: SheetState,
    data: EventDetailsState.Data,
    onShowNotes: () -> Unit,
    onShowAttending: () -> Unit,
    onEventAction: (EventAction, Event?) -> Unit,
) {
    val paywallProvider = LocalPaywallProviderModel.current

    Column(modifier = Modifier.navigationBarsPadding()) {
        if (data.eventLiveState == EntityLiveState.UPCOMING) {
            data.eventStartTime.getStartsInMessage(context)?.let {
                Row(
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(MaterialTheme.colorScheme.onBackground)
                        .padding(8.dp)
                ) {
                    Text(
                        text = it,
                        fontStyle = FontStyle.Italic,
                        style = typography(textVariant = TextVariant.SubHeading2),
                        color = MaterialTheme.colorScheme.onSecondary
                    )
                }
            }
        }
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(MaterialTheme.colorScheme.surfaceContainerLow)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 16.dp, horizontal = 24.dp),
            ) {
                ActionButton(
                    icon = Icons.Outlined.Share,
                    text = stringResource(R.string.share),
                ) {
                    data.let {
                        shareEvent(
                            context = context,
                            shareUrl = it.eventShareUrl,
                            title = it.eventTitle
                        )
                    }
                }

                Spacer(modifier = Modifier.width(24.dp))

                ActionButton(
                    icon = Icons.Outlined.Edit,
                    text = stringResource(R.string.take_notes_label),
                ) {
                    scope.launch {
                        onShowNotes()
                        notesSheetState.show()
                    }
                }

                Spacer(modifier = Modifier.width(24.dp))

                val action = when (data.eventLiveState) {
                    EntityLiveState.UPCOMING -> {
                        if (!data.eventRSVP) {
                            EventAction.RSVP
                        } else {
                            EventAction.JOIN_DISABLE
                        }
                    }

                    EntityLiveState.LIVE -> EventAction.JOIN_ENABLED
                    EntityLiveState.ON_DEMAND -> EventAction.WATCH
                    EntityLiveState.ENDED -> EventAction.ENDED
                    else -> EventAction.REDIRECT
                }

                val buttonText = when (action) {
                    EventAction.JOIN_ENABLED, EventAction.JOIN_DISABLE -> stringResource(R.string.join_live)
                    EventAction.WATCH -> stringResource(R.string.watch)
                    EventAction.RSVP -> stringResource(R.string.rsvp)
                    else -> null
                }

                buttonText?.let {
                    val isJoinDisabled = action == EventAction.JOIN_DISABLE
                    val isRsvp = action == EventAction.RSVP
                    val contentColor = if (isRsvp) {
                        Color.White
                    } else {
                        MaterialTheme.colorScheme.onPrimary
                    }

                    DynamicButton(
                        text = it,
                        isEnabled = !isJoinDisabled,
                        isOutlined = isJoinDisabled,
                        contentColor = contentColor,
                        onClick = {
                            val entitlements = data.event?.requiredEntitlements?.mapNotNull {
                                Entitlement.fromValue(it)
                            } ?: emptyList()

                            fun handleClick() {
                                when {
                                    isRsvp -> {
                                        scope.launch {
                                            onShowAttending()
                                            attendingState.show()
                                        }
                                    }

                                    else -> {
                                        onEventAction(action, data.event)
                                    }
                                }
                            }
                            if (entitlements.contains(Entitlement.ULTRA)) {
                                paywallProvider.showUltraPaywall()
                                return@DynamicButton
                            }
                            paywallProvider.showPaywallForLockedContent(
                                entitlements = data.event?.requiredEntitlements?.mapNotNull {
                                    Entitlement.fromValue(
                                        it
                                    )
                                } ?: emptyList(),
                                placement = OfferPlacement.MASTERY,
                                validEntitlementsClickHandler = {
                                    handleClick()
                                },
                                onComplete = { hasPurchased ->
                                    if (hasPurchased) {
                                        handleClick()
                                    }
                                }
                            )
                        }
                    )
                }
            }
        }
    }
}

@Composable
private fun ActionButton(
    icon: ImageVector,
    text: String,
    onClick: () -> Unit,
) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Box(
            modifier = Modifier
                .size(48.dp)
                .clip(RoundedCornerShape(12.dp))
                .background(MaterialTheme.colorScheme.surfaceVariant)
                .clickable(onClick = onClick),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                modifier = Modifier.size(28.dp),
                tint = MaterialTheme.colorScheme.onSurface
            )
        }
        Text(
            text = text,
            style = typography(textVariant = TextVariant.Caption),
            color = MaterialTheme.colorScheme.onSurface,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(top = 4.dp)
        )
    }
}
