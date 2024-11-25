package com.growthday.views

import androidx.compose.foundation.layout.size
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.growthday.R

@Composable
fun GrowthCoinIcon(
    modifier: Modifier = Modifier
) {
    Icon(
        painter = painterResource(id = R.drawable.growthcoin),
        contentDescription = null,
        tint = Color.Unspecified,
        modifier = modifier.size(20.dp)
    )
}
