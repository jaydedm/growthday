package com.growthday.views.dashboard

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.Text
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.navigation.NavHostController
import coil.compose.SubcomposeAsyncImage
import coil.compose.SubcomposeAsyncImageContent
import com.braze.enums.CardType
import com.braze.models.cards.CaptionedImageCard
import com.braze.models.cards.Card
import com.braze.models.cards.ImageOnlyCard
import com.braze.models.cards.ShortNewsCard
import com.braze.models.cards.TextAnnouncementCard
import com.growthday.models.RecommendedShelfViewModel
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.ROOT_URI
import com.growthday.navigation.ROOT_WEB_URL
import com.growthday.services.DataDogService
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun RecommendedShelf(viewModel: RecommendedShelfViewModel = hiltViewModel()) {
    val cards by viewModel.contentCards.collectAsState()

    DisposableEffect(Unit) {
        onDispose {
            viewModel.cancelContentCardSubscription()
        }
    }

    LazyRow(
        Modifier
            .fillMaxWidth()
            .padding(start = 16.dp),
        horizontalArrangement = Arrangement.spacedBy(15.dp)
    ) {
        if (cards.isNotEmpty()) {
            items(count = cards.size) {
                cards[it].View()
            }
        }
    }
}

@Composable
fun Card.View() {
    val navController = LocalAuthNavController.current
    val context = LocalContext.current
    val cardModifier = Modifier
        .background(
            color = MaterialTheme.colorScheme.background,
            shape = RoundedCornerShape(12.dp)
        )
        .clickable {
            this.handleClick(navController, context)
        }

    @Composable
    fun Content(
        imageUrl: String? = null,
        imageModifier: Modifier = Modifier,
        title: String? = null,
        description: String? = null,
    ) {
        imageUrl?.let {
            SubcomposeAsyncImage(
                model = imageUrl,
                error = { /* TODO */ },
                success = {
                    SubcomposeAsyncImageContent(
                        modifier = imageModifier
                    )
                },
                contentDescription = null
            )
        }
        if (!title.isNullOrBlank() || !description.isNullOrBlank()) {
            Spacer(modifier = Modifier.height(10.dp))
            Column(
                verticalArrangement = Arrangement.spacedBy(2.dp),
            ) {
                // TODO: Leading padding
                title?.let {
                    Text(text = it, style = typography(TextVariant.Heading4))
                }
                description?.let {
                    Text(text = it, style = typography(TextVariant.Body))
                }
            }
        }
    }

    when (this.cardType) {
        CardType.IMAGE -> {
            val card = this as ImageOnlyCard
            Box(
                contentAlignment = Alignment.Center,
                modifier = cardModifier
            ) {
                Content(
                    imageUrl = card.imageUrl,
                    imageModifier = Modifier
                        .height(130.dp)
                        .aspectRatio(16 / 9f)
                        .clip(RoundedCornerShape(12.dp))
                )
            }
        }

        CardType.CAPTIONED_IMAGE -> {
            val card = this as CaptionedImageCard
            Column(
                verticalArrangement = Arrangement.spacedBy(2.dp),
                modifier = cardModifier
            ) {
                Content(
                    imageUrl = card.imageUrl,
                    title = card.title,
                    description = card.description,
                    imageModifier = Modifier
                        .height(180.dp)
                        .aspectRatio(16 / 9f)
                )
            }
        }

        CardType.SHORT_NEWS -> {
            val card = this as ShortNewsCard
            Row(
                horizontalArrangement = Arrangement.spacedBy(5.dp),
                verticalAlignment = Alignment.CenterVertically,
                modifier = cardModifier.width(350.dp)
            ) {
                Spacer(modifier = Modifier.width(10.dp))
                Content(
                    imageUrl = card.imageUrl,
                    title = card.title,
                    description = card.description,
                    imageModifier = Modifier
                        .height(120.dp)
                        .width(120.dp)
                )
            }
        }

        CardType.TEXT_ANNOUNCEMENT -> {
            val card = this as TextAnnouncementCard
            Row(
                horizontalArrangement = Arrangement.spacedBy(5.dp),
                verticalAlignment = Alignment.CenterVertically,
                modifier = cardModifier.width(350.dp)
            ) {
                Spacer(modifier = Modifier.width(10.dp))
                Content(
                    title = card.title,
                    description = card.description,
                    imageModifier = Modifier
                        .height(120.dp)
                        .width(120.dp)
                )
            }
        }

        else -> {}
    }
}

/**
 * Attempts to navigate to the deeplink if one is set (Card.url)
 * */
fun Card.handleClick(navController: NavHostController, context: Context) {
    this.logClick()
    this.logImpression()
    val urlString = url
    if (urlString.isNullOrBlank()) return
    val uri = Uri.parse(urlString)
    try {
        if (urlString.contains(ROOT_URI) || urlString.contains(ROOT_WEB_URL)) {
            navController.navigate(uri)
        } else if (urlString.startsWith("http")) {
            context.startActivity(
                Intent(
                    Intent.ACTION_VIEW,
                    uri
                )
            )
        }
    } catch (e: Exception) {
        DataDogService.logException(
            message = "Error handling deeplink from RecommendedShelf",
            throwable = e
        )
    }
}
