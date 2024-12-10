package com.growthday.views.learn

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.growthday.extensions.ActionContext
import com.growthday.extensions.act
import com.growthday.extensions.getImageUrl
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.views.LocalPaywallProviderModel


@Composable
fun RecentlyPlayedShelf(recentlyPlayed: List<RecentlyPlayed>, modifier: Modifier = Modifier) {
    val playerModel = rememberPlayerViewModel()
    val paywallProvider = LocalPaywallProviderModel.current
    val context = LocalContext.current
    LazyRow(
        modifier = modifier
            .fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(15.dp)
    ) {
        items(count = recentlyPlayed.size) {
            recentlyPlayed[it].getImageUrl()?.let { imageUrl ->
                EntityCard(
                    handleClick = {
                        recentlyPlayed[it].act(
                            ActionContext(
                                appContext = context,
                                playerModel = playerModel,
                                paywallProvider = paywallProvider
                            )
                        )
                    },
                    imageUrl = imageUrl,
                    contentDescription = "" // TODO
                )
            }
        }
    }
}
