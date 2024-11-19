package com.growthday.views.referral

import android.net.Uri
import androidx.annotation.OptIn
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.media3.common.MediaItem
import androidx.media3.common.MimeTypes
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.PlayerView
import com.growthday.R
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@OptIn(UnstableApi::class)
@Composable
fun ReferralHeader() {
    val context = LocalContext.current

    // Initialize ExoPlayer
    val exoPlayer = ExoPlayer.Builder(context).build().apply {
        val mediaItem = MediaItem.Builder()
            .setUri(Uri.parse("https://fast.wistia.com/embed/medias/wt3jvq9bfi.m3u8"))
            .setMimeType(MimeTypes.APPLICATION_M3U8)
            .build()
        setMediaItem(mediaItem)
        prepare()
        playWhenReady = false
    }

    // Release ExoPlayer resources when the composable leaves the composition
    DisposableEffect(Unit) {
        onDispose {
            exoPlayer.release()
        }
    }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text(
            text = stringResource(R.string.earn_50_comission_growthday),
            style = typography(textVariant = TextVariant.Heading4),
            textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth()
        )


        AndroidView(
            factory = { ctx ->
                PlayerView(ctx).apply {
                    player = exoPlayer
                    showController()
                }
            },
            modifier = Modifier
                .fillMaxWidth()
                .height(200.dp)
        )

        Text(
            text = stringResource(R.string.get_paid_promoting_growthday),
            style = typography(textVariant = TextVariant.Heading5),
            textAlign = TextAlign.Left,
            modifier = Modifier.fillMaxWidth()
        )

        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            BulletText(stringResource(R.string.send_people_affiliate_link))
            BulletText(stringResource(R.string.enter_paypal_address))
            BulletText(stringResource(R.string.promote_50_percent_commission))
            BulletText(stringResource(R.string.results_details))
        }
    }
}
@Composable
fun BulletText(text: String) {
    Row(
        verticalAlignment = Alignment.Top,
        modifier = Modifier.padding(start = 8.dp, top = 4.dp)
    ) {
        Text(
            text = "•",
            style = typography(textVariant = TextVariant.Body),
            modifier = Modifier.padding(end = 8.dp)
        )
        Text(
            text = text,
            style = typography(textVariant = TextVariant.Body),
            modifier = Modifier.fillMaxWidth()
        )
    }
}
@Preview(showBackground = true)
@Composable
fun ReferralHeaderPreview() {
    ReferralHeader()
}
