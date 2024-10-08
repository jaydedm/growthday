package com.growthday.views.meetup

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.EntityImage
import com.growthday.R
import com.growthday.views.CoverComponent

@Composable
fun MeetupDetailsTopBar(
    cover: EntityImage?,
    navigateBack: () -> Unit,
) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .size(200.dp)
    ) {
        CoverComponent(url = cover?.url, isS3Path = false)
        Column(modifier = Modifier.statusBarsPadding()) {
            Row(modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp)) {
                IconButton(
                    onClick = navigateBack,
                ) {
                    Icon(
                        modifier = Modifier.size(30.dp),
                        painter = painterResource(id = R.drawable.ic_arrow_back),
                        tint = Color.Unspecified,
                        contentDescription = "back button"
                    )
                }
            }
        }
    }
}
