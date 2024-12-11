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
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.growthday.R
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.LocalDialogModelProvider
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonType

@Composable
fun ChecklistDialog(variant: ChecklistDialogVariant) {
    val dialogModelProvider = LocalDialogModelProvider.current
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
                        text = stringResource(variant.titleResId),
                        style = typography(textVariant = TextVariant.Heading4)
                    )
                }
                Spacer(modifier = Modifier.padding(5.dp))
                Row {
                    Text(
                        text = stringResource(variant.subtitleResId),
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
                        dialogModelProvider.dismissDialog()
                    }) {
                    Text(text = variant.singleInstanceLabel)
                }

                Spacer(modifier = Modifier.padding(2.dp))

                Button(
                    modifier = Modifier.padding(2.dp),
                    type = ButtonType.Ghost,
                    onClick = {
                        variant.handleAllInstancesSave()
                        dialogModelProvider.dismissDialog()
                    }) {
                    Text(text = variant.allInstancesLabel)
                }

                Spacer(modifier = Modifier.padding(4.dp))

                Button(
                    modifier = Modifier.padding(2.dp),
                    type = ButtonType.Primary,
                    onClick = {
                        dialogModelProvider.dismissDialog()
                    }) {
                    Text(text = "Cancel")
                }
            }
        }
    }
}

interface DialogVariant {
    val titleResId: Int
    val subtitleResId: Int
}

sealed class ChecklistDialogVariant(
    val singleInstanceLabel: String,
    val allInstancesLabel: String,
    open val handleSingleInstanceSave: () -> Unit,
    open val handleAllInstancesSave: () -> Unit
) : DialogVariant {
    data class EditTaskConfirmation(
        override val titleResId: Int = R.string.edit_recurring_task,
        override val subtitleResId: Int = R.string.edit_today_or_all,
        override val handleSingleInstanceSave: () -> Unit,
        override val handleAllInstancesSave: () -> Unit
    ) : ChecklistDialogVariant(
        singleInstanceLabel = "Save for Today only",
        allInstancesLabel = "Save for Today and all future days",
        handleSingleInstanceSave = handleSingleInstanceSave,
        handleAllInstancesSave = handleAllInstancesSave
    )

    data class DeleteTaskConfirmation(
        override val titleResId: Int = R.string.delete_recurring_task,
        override val subtitleResId: Int = R.string.delete_today_or_all,
        override val handleSingleInstanceSave: () -> Unit,
        override val handleAllInstancesSave: () -> Unit
    ) : ChecklistDialogVariant(
        singleInstanceLabel = "Delete for Today only",
        allInstancesLabel = "Delete for Today and all future days",
        handleSingleInstanceSave = handleSingleInstanceSave,
        handleAllInstancesSave = handleAllInstancesSave
    )
}
