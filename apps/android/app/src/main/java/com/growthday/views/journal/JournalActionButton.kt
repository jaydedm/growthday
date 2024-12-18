package com.growthday.views.journal

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material3.BottomSheetDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import com.amplifyframework.datastore.generated.model.Journal
import com.growthday.R
import com.growthday.models.SearchJournalModel
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun JournalActionButton(
    journal: Journal,
    viewModel: SearchJournalModel,
    isFromChallenge: Boolean
) {
    val navController = LocalAuthNavController.current
    val isActionSheetPresented = remember { mutableStateOf(false) }
    val modalBottomSheetState = rememberModalBottomSheetState()

    IconButton(onClick = {
        isActionSheetPresented.value = true
    }) {
        Icon(
            imageVector = Icons.Default.MoreVert,
            contentDescription = stringResource(R.string.more)
        )
    }

    if (isActionSheetPresented.value) {
        ModalBottomSheet(
            onDismissRequest = { isActionSheetPresented.value = false },
            sheetState = modalBottomSheetState,
            dragHandle = { BottomSheetDefaults.DragHandle() },
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                TextButton(
                    onClick = {
                        if (isFromChallenge) {
                            viewModel.shouldOpenUpdate(journal.id)
                            navController.popBackStack()
                        } else {
                            navController.navigate("${Screen.JournalUpdate.route}/${journal.id}")
                        }
                        isActionSheetPresented.value = false
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(stringResource(R.string.edit), style = MaterialTheme.typography.bodyLarge)
                }
                Spacer(modifier = Modifier.height(8.dp))
                TextButton(
                    onClick = {
                        deleteJournal(journal, viewModel, navController)
                        isActionSheetPresented.value = false
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        stringResource(R.string.delete),
                        style = MaterialTheme.typography.bodyLarge,
                        color = Color.Red
                    )
                }
            }
        }
    }
}

private fun deleteJournal(
    journal: Journal,
    viewModel: SearchJournalModel,
    navController: NavController
) {
    viewModel.deleteJournal(journal)
    navController.popBackStack()
}
