package com.growthday.views.dashboard

import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.growthday.R
import com.growthday.styles.fontFamily
import com.growthday.views.learn.RecentlyPlayedShelf
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonType

enum class DashboardShelf {
    RECOMMENDED_VIDEOS,
    CONTINUE_WATCHING;

    @Composable
    fun View(recentlyPlayed: List<RecentlyPlayed>? = null) {
        when (this) {
            RECOMMENDED_VIDEOS -> {
                RecommendedShelf()
            }

            CONTINUE_WATCHING -> {
                recentlyPlayed?.let {
                    RecentlyPlayedShelf(
                        it,
                        modifier = Modifier
                            .padding(start = 16.dp)
                            .height(130.dp)
                    )
                }
            }
        }
    }

    @Composable
    fun TabButton(
        currentShelf: DashboardShelf,
        onTap: (DashboardShelf) -> Unit,
    ) {
        val isSelected = currentShelf == this

        val label = when (this) {
            RECOMMENDED_VIDEOS -> stringResource(R.string.recommended_for_you)
            CONTINUE_WATCHING -> stringResource(R.string.continue_watching)
        }

        val containerColor =
            if (isSelected) MaterialTheme.colorScheme.secondary else MaterialTheme.colorScheme.background

        val contentColor =
            if (isSelected) Color.White else MaterialTheme.colorScheme.onSurface

        Button(
            modifier = Modifier
                .height(35.dp),
            type = ButtonType.Primary,
            shape = RoundedCornerShape(10.dp),
            colors = ButtonDefaults.buttonColors(
                containerColor = containerColor,
                contentColor = contentColor
            ),
            onClick = {
                onTap(this)
            }
        ) {
            Text(
                text = label,
                overflow = TextOverflow.Visible,
                style = TextStyle(
                    fontSize = 11.sp,
                    fontWeight = FontWeight.ExtraBold,
                    fontFamily = fontFamily
                ),
                textAlign = TextAlign.Center,
                color = contentColor
            )
        }
    }
}
