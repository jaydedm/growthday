package com.growthday.views.notes

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.R
import com.growthday.models.SearchNoteModel


@Composable
fun EntityTypeSelector(viewModel: SearchNoteModel, onClick: (() -> Unit)? = null) {
    val entityTypes = listOf(
        EntityType.DAILYFIRE,
        EntityType.REPLAY,
        EntityType.COURSE_LESSON
    )
    val entityTypeMap = mapOf(
        EntityType.DAILYFIRE to "Daily fire",
        EntityType.REPLAY to "Events",
        EntityType.COURSE_LESSON to "Courses"
    )
    val selectedEntityType by viewModel.selectedEntityType.collectAsState()

    Row(
        modifier = Modifier
            .horizontalScroll(rememberScrollState())
            .padding(horizontal = 16.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        NoteFilterView(viewModel)

        // Add "All" filter button
        Text(
            text = stringResource(R.string.all),
            color = if (selectedEntityType == null) Color.White else MaterialTheme.colorScheme.onBackground,
            style = MaterialTheme.typography.bodyMedium,
            modifier = Modifier
                .background(
                    if (selectedEntityType == null) Color.Black else MaterialTheme.colorScheme.surfaceContainerLow,
                    shape = MaterialTheme.shapes.small
                )
                .padding(8.dp)
                .clickable {
                    viewModel.updateSelectedEntityType(null)
                    viewModel.search()
                    onClick?.let { it() }
                }
        )


        // Add buttons for each entity type
        entityTypes.forEach { entityType ->
            val isSelected = selectedEntityType == entityType
            Row {
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = entityTypeMap[entityType] ?: entityType.name,
                    style = MaterialTheme.typography.bodyMedium,

                    color = if (isSelected) Color.White else MaterialTheme.colorScheme.onBackground,
                    modifier = Modifier
                        .background(
                            if (isSelected) Color.Black else MaterialTheme.colorScheme.surfaceContainerLow,
                            shape = MaterialTheme.shapes.small
                        )
                        .padding(8.dp)
                        .clickable {
                            viewModel.updateSelectedEntityType(entityType)
                            viewModel.search()
                            onClick?.let { it() }
                        }
                )
            }

        }
        Spacer(Modifier)
    }
}
