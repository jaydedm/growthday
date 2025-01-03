package com.growthday.views.journal

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.JournalType
import com.growthday.models.displayName
import com.growthday.models.icon

@Composable
fun JournalTypeSelector(
    localSelectedJournalType: JournalType,
    onJournalTypeChange: (JournalType) -> Unit,
) {
    LazyRow(
        modifier = Modifier.fillMaxWidth(),
        contentPadding = PaddingValues(16.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        val journalTypes = JournalType.entries.toMutableList()
        journalTypes.remove(JournalType.CUSTOM)
        val typesSorted = journalTypes.sortedByDescending { it == localSelectedJournalType }

        items(typesSorted) { type ->
            val isSelected = localSelectedJournalType == type

            val journalTypeButtonColor = if (isSelected) {
                MaterialTheme.colorScheme.primary
            } else {
                MaterialTheme.colorScheme.surfaceContainerLow
            }

            Button(
                colors = ButtonDefaults.buttonColors(journalTypeButtonColor),
                shape = RoundedCornerShape(12.dp),
                contentPadding = PaddingValues(8.dp),
                onClick = {
                    if (isSelected) {
                        onJournalTypeChange(JournalType.CUSTOM)
                    } else {
                        onJournalTypeChange(type)
                    }
                },
            ) {
                val contentColor = if (isSelected) {
                    MaterialTheme.colorScheme.onPrimary
                } else {
                    MaterialTheme.colorScheme.onSurface
                }

                val iconColor = if (isSelected) {
                    MaterialTheme.colorScheme.onPrimary
                } else {
                    Color.Unspecified
                }

                Row(
                    verticalAlignment = androidx.compose.ui.Alignment.CenterVertically
                ) {
                    Icon(
                        painter = painterResource(type.icon),
                        contentDescription = type.name,
                        modifier = Modifier.size(20.dp),
                        tint = iconColor
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = type.displayName,
                        color = contentColor,
                    )
                    if (isSelected) {
                        Spacer(modifier = Modifier.width(8.dp))
                        Icon(
                            imageVector = Icons.Filled.Close,
                            contentDescription = "Selected",
                            modifier = Modifier.size(20.dp),
                            tint = contentColor
                        )
                    }
                }
            }
        }
    }
}
