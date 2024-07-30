package com.growthday.growthday.views.journal

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.text.ClickableText
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.JournalType
import com.growthday.growthday.R
import com.growthday.growthday.styles.DeepBlue
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun JournalTypeChangeAlertDialog(
    onDismissRequest: () -> Unit,
    onConfirm: () -> Unit,
    onDismiss: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismissRequest,
        title = { Text(stringResource(R.string.change_journal_type)) },
        text = { Text(stringResource(R.string.journal_type_warning)) },
        confirmButton = {
            TextButton(onClick = onConfirm) {
                Text(stringResource(R.string.proceed))
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text(stringResource(R.string.cancel))
            }
        }
    )
}


@Composable
fun TodaysFormattedDate(): String {
    val currentDate = remember { Date() }
    val formatter = remember { SimpleDateFormat("MMMM d, yyyy", Locale.getDefault()) }
    return remember { formatter.format(currentDate) }
}



@Composable
fun ClearPromptText(onJournalTypeChange: (JournalType) -> Unit) {
    Box(contentAlignment = Alignment.TopEnd, modifier = Modifier.fillMaxWidth().padding(end = 4.dp)) {
        ClickableText(
            text = AnnotatedString(stringResource(R.string.clear_prompt)),
            style = TextStyle(color = DeepBlue),
            onClick = { onJournalTypeChange(JournalType.CUSTOM) },
        )
    }
}
