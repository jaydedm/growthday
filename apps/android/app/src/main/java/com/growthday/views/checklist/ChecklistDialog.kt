package com.growthday.views.checklist

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonType

@Composable
fun ChecklistDialog(handleDismiss: () -> Unit, variant: ChecklistDialogVariant) {
    Dialog(
        onDismissRequest = { handleDismiss() },
    ) {
        Box(
            modifier = Modifier
        ) {
            Card(
                shape = RoundedCornerShape(16.dp),
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center,
                    modifier = Modifier.padding(16.dp)
                ) {
                    Row {
                        Text(
                            text = variant.title,
                            style = typography(textVariant = TextVariant.Heading4)
                        )
                    }
                    Spacer(modifier = Modifier.padding(5.dp))
                    Row {
                        Text(
                            text = variant.subtitle,
                            style = typography(textVariant = TextVariant.BodySmall),
                            textAlign = TextAlign.Center
                        )
                    }

                    Spacer(modifier = Modifier.padding(10.dp))

                    Button(
                        modifier = Modifier.padding(2.dp),
                        type = ButtonType.Ghost,
                        onClick = {
                            variant.handleSingleInstanceSave()
                            handleDismiss()
                        }) {
                        Text(text = variant.singleInstanceLabel)
                    }

                    Spacer(modifier = Modifier.padding(2.dp))

                    Button(
                        modifier = Modifier.padding(2.dp),
                        type = ButtonType.Ghost,
                        onClick = {
                            variant.handleAllInstancesSave()
                            handleDismiss()
                        }) {
                        Text(text = variant.allInstancesLabel)
                    }

                    Spacer(modifier = Modifier.padding(4.dp))

                    Button(
                        modifier = Modifier.padding(2.dp),
                        type = ButtonType.Primary,
                        onClick = { handleDismiss() }) {
                        Text(text = "Cancel")
                    }
                }
            }
        }
    }
}

sealed class ChecklistDialogVariant(
    val title: String,
    val subtitle: String,
    val singleInstanceLabel: String,
    val allInstancesLabel: String,
    open val handleSingleInstanceSave: () -> Unit,
    open val handleAllInstancesSave: () -> Unit
) {
    data class EditTaskConfirmation(
        override val handleSingleInstanceSave: () -> Unit,
        override val handleAllInstancesSave: () -> Unit
    ) : ChecklistDialogVariant(
        title = "Edit Recurring Task",
        subtitle = "Do you want to save this updated task for today only, or today and all future days?",
        singleInstanceLabel = "Save for Today only",
        allInstancesLabel = "Save for Today and all future days",
        handleSingleInstanceSave = handleSingleInstanceSave,
        handleAllInstancesSave = handleAllInstancesSave
    )

    data class DeleteTaskConfirmation(
        override val handleSingleInstanceSave: () -> Unit,
        override val handleAllInstancesSave: () -> Unit
    ) : ChecklistDialogVariant(
        title = "Delete Recurring Task",
        subtitle = "Do you want to delete this task for today only, or today and all future days?",
        singleInstanceLabel = "Delete for Today only",
        allInstancesLabel = "Delete for Today and all future days",
        handleSingleInstanceSave = handleSingleInstanceSave,
        handleAllInstancesSave = handleAllInstancesSave
    )
}
