package com.growthday.growthday.views.journal

import androidx.compose.runtime.Composable
import androidx.compose.ui.res.stringResource
import com.growthday.growthday.R
import com.growthday.growthday.utils.ShareUrls
import com.growthday.growthday.views.ShareButton

@Composable
fun JournalShareButton(
) {
    ShareButton(url = ShareUrls.JOURNAL,
        title = stringResource(R.string.journal),
    )
}
