package com.growthday.views

import androidx.compose.foundation.layout.size
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.Dp
import com.growthday.R
import com.growthday.styles.DayBreak

@Composable
fun LogoView(size: Dp) {
    Icon(
        painter = painterResource(id = R.drawable.ic_logo),
        contentDescription = null,
        tint = DayBreak,
        modifier = Modifier.size(size)
    )
}
