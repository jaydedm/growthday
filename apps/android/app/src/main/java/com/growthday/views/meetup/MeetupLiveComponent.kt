package com.growthday.views.meetup

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.styles.Error400
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun MeetupLiveComponent() {
    Box(
        modifier = Modifier
            .background(
                color = Error400,
                shape = RoundedCornerShape(2.dp)
            )
            .padding(horizontal = 6.dp, vertical = 2.dp)
    ) {
        Text(
            text = stringResource(R.string.live).uppercase(),
            color = MaterialTheme.colorScheme.onPrimary,
            style = typography(textVariant = TextVariant.Caption)
        )
    }
}
