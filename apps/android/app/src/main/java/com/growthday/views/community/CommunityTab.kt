package com.growthday.views.community

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun CommunityTab(
    text: String,
    isSelected: Boolean,
    onClick: () -> Unit,
) {
    val selectedColor = MaterialTheme.colorScheme.surfaceVariant
    val unselectedColor = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.9f)
    Box(
        modifier = Modifier
            .padding(horizontal = 4.dp)
            .height(50.dp)
            .background(
                color = if (isSelected) unselectedColor else selectedColor,
                shape = RoundedCornerShape(8.dp)
            )
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text,
            style = typography(textVariant = TextVariant.SubHeading2),
            color = if (isSelected) selectedColor else unselectedColor
        )
    }
}
