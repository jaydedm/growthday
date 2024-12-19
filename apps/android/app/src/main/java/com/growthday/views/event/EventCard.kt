package com.growthday.views.event

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Check
import androidx.compose.material.icons.outlined.Share
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import coil.compose.SubcomposeAsyncImage
import coil.compose.SubcomposeAsyncImageContent
import com.amplifyframework.datastore.generated.model.EntityLiveState
import com.growthday.R
import com.growthday.enums.Entitlement
import com.growthday.enums.OfferPlacement
import com.growthday.models.Event
import com.growthday.models.state.EventRSVPState
import com.growthday.styles.Error400
import com.growthday.styles.Grey70
import com.growthday.styles.Success
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.isToday
import com.growthday.views.DynamicButton
import com.growthday.views.LocalPaywallProviderModel
import com.growthday.views.meetup.PresenceView
import java.util.Calendar

@Composable
fun EventCard(
    isHorizontalList: Boolean = true,
    event: Event,
    rsvpState: EventRSVPState,
    onRsvp: (event: Event) -> Unit,
    onNavigateToDetails: (id: String) -> Unit,
) {
    val context = LocalContext.current
    val paywallProvider = LocalPaywallProviderModel.current

    val dateTextColor = when {
        event.liveState == EntityLiveState.LIVE -> Error400
        event.startTime != null && Calendar.getInstance()
            .isToday(event.startTime!!.toDate()) -> Success

        else -> Grey70
    }

    Box(modifier = Modifier.padding(start = 2.dp)) {
        Surface(
            modifier = Modifier
                .then(
                    if (isHorizontalList) {
                        Modifier.width(300.dp)
                    } else {
                        Modifier
                            .fillMaxWidth()
                            .padding(16.dp)
                    }
                )
                .clickable {
                    onNavigateToDetails(event.id)
                },
            shape = RoundedCornerShape(8.dp),
            color = MaterialTheme.colorScheme.onPrimary,
            shadowElevation = 2.dp
        ) {
            Column {
                event.images?.firstOrNull()?.let { imageUrl ->
                    SubcomposeAsyncImage(
                        model = imageUrl.url,
                        contentDescription = null,
                        modifier = Modifier
                            .fillMaxWidth()
                            .aspectRatio(16 / 9f)
                            .clip(RoundedCornerShape(topStart = 8.dp, topEnd = 8.dp))
                            .height(200.dp),
                        contentScale = ContentScale.Crop,
                        success = { SubcomposeAsyncImageContent() }
                    )
                }

                Column(
                    modifier = Modifier.padding(
                        top = 8.dp,
                        start = 16.dp,
                        end = 16.dp,
                        bottom = 16.dp
                    )
                ) {
                    Text(
                        text = event.formattedTime,
                        color = dateTextColor,
                        style = typography(textVariant = TextVariant.BodySmall),
                    )

                    Spacer(modifier = Modifier.height(4.dp))

                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp)
                    ) {
                        Text(
                            text = event.title,
                            maxLines = 2,
                            style = typography(TextVariant.Heading5),
                            color = MaterialTheme.colorScheme.onSurface,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier
                                .fillMaxWidth()
                                .align(Alignment.TopStart)
                        )
                    }
                }

                HorizontalDivider(color = MaterialTheme.colorScheme.surfaceVariant)

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 10.dp, horizontal = 16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    when {
                        event.liveState == EntityLiveState.UPCOMING && !rsvpState.isRSVPLoading -> {
                            if (rsvpState.isRSVPed) {
                                Box(modifier = Modifier.padding(vertical = 6.dp)) {
                                    PresenceView(
                                        text = stringResource(R.string.going),
                                        icon = Icons.Outlined.Check,
                                        bgColor = Success
                                    )
                                }
                            } else {
                                RsvpButton {
                                    val reqEntitlements = event.requiredEntitlements.mapNotNull {
                                        Entitlement.fromValue(it)
                                    }
                                    if (reqEntitlements.contains(Entitlement.ULTRA)) {
                                        paywallProvider.showUltraPaywall()
                                        return@RsvpButton
                                    }
                                    paywallProvider.showPaywallForLockedContent(
                                        entitlements = reqEntitlements,
                                        placement = OfferPlacement.MASTERY,
                                        validEntitlementsClickHandler = {
                                            onRsvp(event)
                                        },
                                        onComplete = { hasPurchased ->
                                            if (hasPurchased) {
                                                onRsvp(event)
                                            }
                                        }
                                    )
                                }
                            }
                        }

                        rsvpState.isRSVPLoading -> {
                            Box(modifier = Modifier.padding(vertical = 10.dp)) {
                                CircularProgressIndicator(modifier = Modifier.size(20.dp))
                            }
                        }
                    }

                    Spacer(modifier = Modifier.weight(1f))

                    Row(
                        modifier = Modifier
                            .clickable {
                                shareEvent(context, event.shareUrl, event.title)
                            }
                            .padding(end = 8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.Outlined.Share,
                            contentDescription = stringResource(R.string.share),
                            tint = MaterialTheme.colorScheme.onSurface,
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = stringResource(R.string.share),
                            color = MaterialTheme.colorScheme.onSurface,
                            style = typography(textVariant = TextVariant.Button)
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun RsvpButton(onRsvp: () -> Unit) {
    DynamicButton(
        text = stringResource(R.string.rsvp),
        isOutlined = true,
        onClick = onRsvp,
        modifier = Modifier.size(100.dp, 40.dp)
    )
}
