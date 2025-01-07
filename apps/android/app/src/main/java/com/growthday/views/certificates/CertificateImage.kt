package com.growthday.views.certificates

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.BrokenImage
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import coil.compose.SubcomposeAsyncImage
import coil.compose.SubcomposeAsyncImageContent
import coil.request.ImageRequest
import com.growthday.R
import kotlinx.coroutines.delay

@Composable
fun CertificateImage(
    url: String,
    enableActions: () -> Unit = {}
) {
    val retries = remember { mutableIntStateOf(0) }

    @Composable
    fun loading(retry: Boolean = false) {
        Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
            LaunchedEffect(retry) {
                if (retry) {
                    delay(3000)
                    retries.intValue++
                }
            }
            CircularProgressIndicator()
        }
    }

    @Composable
    fun error() {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
            modifier = Modifier.fillMaxWidth()
        ) {
            Icon(
                imageVector = Icons.Default.BrokenImage,
                contentDescription = null,
                modifier = Modifier.size(64.dp)
            )
            Text(stringResource(R.string.something_went_wrong))
        }
    }

    val imageRequest = ImageRequest.Builder(LocalContext.current)
        .data(url)
        .setParameter(
            "retry_hash",
            retries.intValue,
            memoryCacheKey = null
        )
        .build()

    SubcomposeAsyncImage(
        model = imageRequest,
        loading = { loading() },
        error = {
            println(it.result.request)
            println(it.result.throwable)
            if (retries.intValue < 3) {
                loading(retry = true)
            } else {
                error()
            }
        },
        success = {
            enableActions()
            SubcomposeAsyncImageContent(
                modifier = Modifier
                    .clip(RoundedCornerShape(8.dp)),
            )
        },
        contentDescription = null
    )
}
