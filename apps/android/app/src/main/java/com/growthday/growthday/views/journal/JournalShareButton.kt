package com.growthday.growthday.views.journal

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import com.growthday.growthday.R
import com.growthday.growthday.utils.ShareUrls
import com.growthday.growthday.views.ShareContent

@Composable
fun JournalShareButton(
) {
    val context = LocalContext.current
    IconButton(onClick = {
        ShareContent(context, ShareUrls.JOURNAL, "Journal", null);

    }) {
        Icon(
            imageVector = Icons.Default.Share,
            contentDescription = stringResource(R.string.share)
        )
    }
}
