package com.growthday.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.Note
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.styles.DeepBlue
import com.growthday.views.notes.NoteEntityCard
import dev.jeziellago.compose.markdowntext.MarkdownText
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale


@Composable
fun NoteCard(note: Note) {
    val navController = LocalAuthNavController.current
    val formattedDate = remember(note.createdAt) {
        val formatter = SimpleDateFormat("MMMM d, yyyy", Locale.getDefault())
        note.createdAt?.let { formatter.format(it.toDate()) } ?: formatter.format(Date())
    }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clickable {
                val route = Screen.NoteDetail.createRoute(
                    mapOf("noteId" to note.parentId)
                )
                navController.navigate(
                    route
                )

            }
            .padding(horizontal = 16.dp)
            .padding(top = 16.dp)
    ) {
        NoteEntityCard(note = note, showPin = true, showChevron = false, isClickable = false)

        MarkdownText(
            markdown = note.content,
            style = MaterialTheme.typography.bodyMedium,
            maxLines = 4,
            onClick = {
                navController.navigate(
                    Screen.NoteDetail.createRoute(
                        mapOf("noteId" to note.parentId)
                    )
                )
            },
            linkColor = DeepBlue,
            modifier = Modifier.padding(bottom = 4.dp)
        )

        Text(
            text = formattedDate,
            style = MaterialTheme.typography.bodyMedium.copy(color = Color.Gray)
        )

        Spacer(modifier = Modifier.height(16.dp))
        HorizontalDivider(Modifier)
    }
}


