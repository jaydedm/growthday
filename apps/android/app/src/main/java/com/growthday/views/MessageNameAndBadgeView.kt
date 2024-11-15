package com.growthday.views

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.UserProfileBadges
import com.growthday.styles.TextVariant
import com.growthday.styles.typography

@Composable
fun MessageNameAndBadgeView(
    displayName: String,
    badges: UserProfileBadges?
) {
    val badgeViews = generateBadgeViews(badges)

    if (badgeViews.size == 1) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Text(
                text = displayName,
                style = typography(textVariant = TextVariant.SubHeading2),
                color = MaterialTheme.colorScheme.onBackground
            )
            badgeViews.firstOrNull()?.invoke()
        }
    } else if (badgeViews.size > 1) {
        Column(
            verticalArrangement = Arrangement.spacedBy(4.dp),
            horizontalAlignment = Alignment.Start
        ) {
            Text(
                text = displayName,
                style = typography(textVariant = TextVariant.SubHeading2),
                color = MaterialTheme.colorScheme.onBackground
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                badgeViews.forEach { badgeView -> badgeView.invoke() }
            }
        }
    } else {
        Text(
            text = displayName,
            style = typography(textVariant = TextVariant.SubHeading2),
            color = MaterialTheme.colorScheme.onBackground
        )
    }
}

private fun generateBadgeViews(badges: UserProfileBadges?): List<@Composable () -> Unit> {
    val badgeViews = mutableListOf<@Composable () -> Unit>()

    if (badges?.ultra == true) {
        badgeViews.add { UltraBadgeView() }
    }
    if (badges?.chpc == true) {
        badgeViews.add { CHPCBadgeView() }
    }
    if (badges?.growthday == true) {
        badgeViews.add { TeamBadgeView() }
    }

    return badgeViews
}
