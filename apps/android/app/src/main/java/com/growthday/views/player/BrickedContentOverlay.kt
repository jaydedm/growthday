package com.growthday.views.player

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.height
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.enums.Entitlement
import com.growthday.enums.OfferPlacement
import com.growthday.extensions.asStateFlow
import com.growthday.extensions.isLiveEvent
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.models.state.MediaPlayerUIState
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.LocalPaywallProviderModel
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

@Composable
fun BrickedContentOverlay() {
    val scope = rememberCoroutineScope()
    val brickedState: StateFlow<Boolean> = MediaPlayerUIState.isBricked.asStateFlow(
        scope,
        false
    )
    val bricked by brickedState.collectAsState()
    val playerModel = rememberPlayerViewModel()
    val currentMediaItem = playerModel.currentMediaItem.value
    val overlayAlpha = remember { mutableFloatStateOf(0f) }

    LaunchedEffect(currentMediaItem) {
        currentMediaItem?.let {
            if (it.isLiveEvent()) {
                overlayAlpha.floatValue = 1f
            } else {
                overlayAlpha.floatValue = 0.9f
            }
        }
    }

    AnimatedVisibility(
        visible = bricked,
    ) {

        Box(
            modifier = Modifier
                .aspectRatio(16F / 9F)
                .background(
                    color = Color.LightGray.copy(alpha = overlayAlpha.value)
                )
        ) {
            CloseButton(modifier = Modifier.align(Alignment.TopStart))
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center,
                modifier = Modifier
                    .align(Alignment.Center)
                    .height(300.dp)
            ) {
                Text(
                    text = stringResource(R.string.feeling_inspired),
                    style = typography(TextVariant.Heading3),
                    color = Color.Black
                )
                Spacer(modifier = Modifier.height(12.dp))
                Text(
                    text = stringResource(R.string.get_the_full_experience),
                    style = typography(TextVariant.Heading5),
                    color = Color.Black
                )
                Spacer(modifier = Modifier.height(16.dp))
                UpgradeButton()
            }
        }
    }
}

@Composable
private fun CloseButton(modifier: Modifier = Modifier) {
    val playerModel = rememberPlayerViewModel()
    IconButton(
        onClick = {
            MediaPlayerUIState.reset()
            playerModel.stop()
        },
        modifier = modifier
    ) {
        Icon(
            imageVector = Icons.Default.Close,
            contentDescription = "Close",
            tint = Color.Black
        )
    }
}

@Composable
private fun UpgradeButton() {
    val paywallProvider = LocalPaywallProviderModel.current
    val scope = rememberCoroutineScope()
    val playerModel = rememberPlayerViewModel()
    val currentMediaItem = playerModel.currentMediaItem.value
    var labelResId = R.string.upgrade_to_mastery
    var placement = OfferPlacement.MEDIA_PLAYER
    val requiredEntitlements = paywallProvider.requiredEntitlements.collectAsState()

    if (requiredEntitlements.value.contains(Entitlement.ULTRA)) {
        labelResId = R.string.upgrade_to_ultra
        placement = OfferPlacement.ULTRA
    }

    if (requiredEntitlements.value.any { it in Entitlement.oneTimeOffers() }) {
        labelResId = R.string.get_access
    }

    LaunchedEffect(currentMediaItem) {
        currentMediaItem?.let {
            paywallProvider.getRequiredEntitlementsFor(currentMediaItem.mediaId)
        }
    }

    Button(
        onClick = {
            scope.launch {
                paywallProvider.showPaywallForLockedContent(
                    entitlements = requiredEntitlements.value,
                    placement = placement,
                    validEntitlementsClickHandler = {},
                    onComplete = { hasPurchased ->
                        if (hasPurchased) {
                            MediaPlayerUIState.isBricked.value = false
                        }
                    }
                )
            }
        }
    ) {
        Text(
            text = stringResource(labelResId),
            color = Color.White
        )
    }
}


@Preview
@Composable
fun BrickedContentOverlayPreview() {
    BrickedContentOverlay()
}
