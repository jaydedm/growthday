package com.growthday.views.notes

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.HorizontalDivider
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.growthday.views.SkeletonCardView

@Composable
fun LoadingState() {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp),
        horizontalAlignment = Alignment.Start
    ) {
        Spacer(modifier = Modifier.height(16.dp))
        SkeletonCardView()
        Spacer(modifier = Modifier.height(16.dp))
        HorizontalDivider(Modifier)
        Spacer(modifier = Modifier.height(16.dp))
        SkeletonCardView()
        Spacer(modifier = Modifier.height(16.dp))
        HorizontalDivider(Modifier)
    }
}
