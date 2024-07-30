package com.growthday.growthday.views.journal

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.JournalType
import com.growthday.growthday.models.displayName
import com.growthday.growthday.models.icon
import com.growthday.growthday.styles.DeepBlue
import com.growthday.growthday.styles.Neutral300

@Composable
fun JournalTypeSelector(
    localSelectedJournalType: JournalType,
    onJournalTypeChange: (JournalType) -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .horizontalScroll(rememberScrollState())
    ) {
        JournalType.entries.forEach { type ->
            Button(
                onClick = { onJournalTypeChange(type) },
                colors = ButtonDefaults.buttonColors(
                    if (localSelectedJournalType == type) DeepBlue else Neutral300
                ),
                shape = RoundedCornerShape(10),
                modifier = Modifier.padding(horizontal = 4.dp, vertical = 8.dp)
            ) {
                Icon(
                    imageVector = type.icon,
                    contentDescription = type.name,
                    modifier = Modifier
                        .size(20.dp)
                        .padding(end = 4.dp),
                    tint = if (localSelectedJournalType == type) Color.White else Color.Black
                )
                Text(
                    text = type.displayName,
                    color = if (localSelectedJournalType == type) Color.White else Color.Black
                )
            }
        }
    }
}
