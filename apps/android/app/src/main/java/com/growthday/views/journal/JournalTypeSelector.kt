package com.growthday.views.journal

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.JournalType
import com.growthday.models.displayName
import com.growthday.models.icon

@Composable
fun JournalTypeSelector(
    isPromptSelected: Boolean,
    localSelectedJournalType: JournalType,
    onJournalTypeChange: (JournalType) -> Unit,
) {
    if (isPromptSelected) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
        ) {
            JournalType.entries.forEach { type ->
                val journalTypeButtonColor =
                    if (localSelectedJournalType == type) MaterialTheme.colorScheme.primary
                    else MaterialTheme.colorScheme.surfaceContainerLow

                Button(
                    onClick = { onJournalTypeChange(type) },
                    colors = ButtonDefaults.buttonColors(
                        journalTypeButtonColor
                    ),
                    shape = RoundedCornerShape(10),
                    modifier = Modifier.padding(horizontal = 4.dp, vertical = 8.dp)
                ) {

                    val contentColor =
                        if (localSelectedJournalType == type) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurface

                    Icon(
                        imageVector = type.icon,
                        contentDescription = type.name,
                        modifier = Modifier
                            .size(20.dp)
                            .padding(end = 4.dp),
                        tint = contentColor
                    )
                    Text(
                        text = type.displayName,
                        color = contentColor
                    )
                }
            }
        }
    } else {
        val type = JournalType.CUSTOM
        Button(
            onClick = { onJournalTypeChange(type) },
            colors = ButtonDefaults.buttonColors(
                MaterialTheme.colorScheme.surfaceContainerLow
            ),
            shape = RoundedCornerShape(10),
            modifier = Modifier
                .padding(horizontal = 16.dp)
                .offset(y = (-18).dp)
        ) {
            Icon(
                imageVector = type.icon,
                contentDescription = type.name,
                modifier = Modifier
                    .size(20.dp)
                    .padding(end = 4.dp),
                tint = MaterialTheme.colorScheme.onSurface
            )
            Text(
                text = type.displayName,
                color = MaterialTheme.colorScheme.onSurface
            )
        }
    }
}
