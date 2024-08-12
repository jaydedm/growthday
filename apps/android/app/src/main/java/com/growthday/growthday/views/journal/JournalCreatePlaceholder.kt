package com.growthday.growthday.views.journal

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AddPhotoAlternate
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.JournalType
import com.growthday.growthday.R
import com.growthday.growthday.models.displayName
import com.growthday.growthday.models.icon
import com.growthday.growthday.styles.Neutral300
import com.growthday.growthday.ui.screens.LocalJournalNavController

@Composable
fun JournalCreatePlaceholder() {
    val navController = LocalJournalNavController.current

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(MaterialTheme.colorScheme.background)
            .padding(horizontal = 16.dp, vertical = 8.dp)
            .clickable(
                indication = null,
                interactionSource = remember { MutableInteractionSource() }
            ) {
                navController.navigate("journal_create")
            }
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
        ) {
            JournalType.entries.forEach { type ->
                Button(
                    colors = ButtonDefaults.buttonColors(
                       MaterialTheme.colorScheme.surfaceContainerLow
                    ),
                    shape = RoundedCornerShape(10),
                    modifier = Modifier.padding(horizontal = 4.dp, vertical = 8.dp),
                    onClick = {
                        navController.navigate("journal_create")
                    }
                ) {
                    Icon(
                        imageVector = type.icon,
                        contentDescription = type.name,
                        modifier = Modifier
                            .size(20.dp)
                            .padding(end = 4.dp),
                        tint =  MaterialTheme.colorScheme.onSurface
                    )
                    Text(
                        text = type.displayName,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                }
            }
        }

        // Placeholder for the text area
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(80.dp)
                .padding(horizontal = 16.dp)
                .background(MaterialTheme.colorScheme.background)
                .alpha(0.3f)
        ) {
            Text(
                text = stringResource(R.string.journals_write_placeholder),
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurface
            )
        }

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {

            Icon(
                imageVector = Icons.Outlined.AddPhotoAlternate,
                contentDescription = stringResource(R.string.add_photo),
                modifier = Modifier.size(24.dp),
            )

            Button(
                onClick = { },
                enabled = false,
                modifier = Modifier
                    .padding(horizontal = 8.dp, vertical = 2.dp)
                    .clickable(enabled = false) {}
            ) {
                Text(stringResource(R.string.submit))
            }
        }
    }
}
