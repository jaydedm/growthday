package com.growthday.growthday.screens

import LocalYouScreenNavController
import android.annotation.SuppressLint
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.FilterList
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.amplifyframework.datastore.generated.model.EntityType
import com.google.accompanist.swiperefresh.SwipeRefresh
import com.google.accompanist.swiperefresh.rememberSwipeRefreshState
import com.growthday.growthday.R
import com.growthday.growthday.models.SearchNoteModel
import com.growthday.growthday.ui.NoteCard
import com.growthday.growthday.ui.NoteDetailScreen
import com.growthday.growthday.utils.Identifiers
import com.growthday.growthday.views.SkeletonCardView
import com.growthday.growthday.views.modifiers.TextField
import com.growthday.growthday.views.modifiers.TextFieldModifiers.textFieldDefault
import com.growthday.growthday.views.modifiers.TextFieldType


val LocalNoteNavController = staticCompositionLocalOf<NavController> {
    error("No NavController provided")
}

@Composable
fun NotesScreen() {
    val navController = rememberNavController()
    val viewModel: SearchNoteModel = viewModel()

    CompositionLocalProvider(LocalNoteNavController provides navController) {
        NavHost(navController, startDestination = "notes") {
            composable("notes") {
                NotesContent(viewModel)
            }
            composable(
                "note_detail/{noteId}",
                arguments = listOf(navArgument("noteId") { type = NavType.StringType })
            ) { backStackEntry ->
                val noteId = backStackEntry.arguments?.getString("noteId")
                val note = viewModel.notes.collectAsState().value.find { it.id == noteId }
                note?.let {
                    NoteDetailScreen(note = it, viewModel, navController = navController)
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@SuppressLint("UnusedMaterial3ScaffoldPaddingParameter")
@Composable
fun NotesContent(viewModel: SearchNoteModel) {
    val notes by viewModel.notes.collectAsState()
    val isLoading by viewModel.isLoading.collectAsState()
    val showPinned by viewModel.showPinned.collectAsState()
    val query by viewModel.query.collectAsState()
    val navController = LocalYouScreenNavController.current

    Column(modifier = Modifier.fillMaxSize()) {
        TopAppBar(
            modifier = Modifier.background(Color.Red),
            title = {
                Text(
                    "Notes",
                )
            },
            navigationIcon = {
                IconButton(onClick = {navController.popBackStack()}) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = stringResource(R.string.back_nav_content_desc)
                    )
                }
            },
            windowInsets = WindowInsets(top = 0, bottom = 0)

        )
        SearchBar(viewModel = viewModel)
        EntityTypeSelector(viewModel = viewModel)
        if (notes.isEmpty() && !isLoading && query.isEmpty() && !showPinned) {
            EmptyState()
        } else {
            if (isLoading && notes.isEmpty()) {
                LoadingState()
            } else if (notes.isEmpty()) {
                NoResultsState(query = query)
            } else {
                NotesList(viewModel = viewModel)
                if (isLoading && notes.isNotEmpty()) {
                    SkeletonCardView()
                }
            }
        }
    }
}


@Composable
fun EmptyState() {
    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Image(
            painter = painterResource(id = R.drawable.notes_empty),
            contentDescription = null,
        )
        Text(text = stringResource(R.string.no_notes_written_yet), color = Color.Gray)
    }
}

@Composable
fun NoResultsState(query: String) {
    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Image(
            painter = painterResource(id = R.drawable.notes_no_result),
            contentDescription = null,
        )
        Text(
            text = if (query.isEmpty()) stringResource(R.string.no_results) else "No search results for $query",
            color = Color.Gray
        )
    }
}

@Composable
fun LoadingState() {
    Column(
        modifier = Modifier
            .fillMaxWidth().padding(16.dp),
        horizontalAlignment = Alignment.Start
    ) {
        Spacer(modifier = Modifier.height(16.dp))
        SkeletonCardView()
        Spacer(modifier = Modifier.height(16.dp))
        HorizontalDivider(Modifier)
        Spacer(modifier = Modifier.height(16.dp))
        SkeletonCardView()
        Spacer(modifier = Modifier.height(16.dp))
        HorizontalDivider(Modifier)
    }
}

@Composable
fun SearchBar(viewModel: SearchNoteModel) {
    val keyboardController = LocalSoftwareKeyboardController.current
    var text by remember { mutableStateOf(viewModel.query.value) }
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .testTag(Identifiers.Screens.Search.title),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        TextField(
            type = TextFieldType.Search,
            modifier = Modifier.textFieldDefault(),
            value = text,
            onValueChange = {
                text = it
                viewModel.updateQuery(it)

                if (it == "") {
                    viewModel.updateQuery(text)
                    viewModel.searchNotes()
                }
            },
            label = { Text(text = stringResource(R.string.search_label)) },
            keyboardOptions = KeyboardOptions.Default.copy(
                imeAction = ImeAction.Search
            ),
            keyboardActions = KeyboardActions(
                onSearch = {
                    viewModel.updateQuery(text)
                    viewModel.searchNotes()
                    if (keyboardController != null) {
                        keyboardController.hide()
                    }
                }
            )
        )
    }
}

@Composable
fun EntityTypeSelector(viewModel: SearchNoteModel) {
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
            color = if (selectedEntityType == null) Color.White else Color.Black,
            style = MaterialTheme.typography.bodyMedium,
            modifier = Modifier
                .background(
                    if (selectedEntityType == null) Color.Black else Color.LightGray,
                    shape = MaterialTheme.shapes.small
                )
                .padding(8.dp)
                .clickable {
                    viewModel.updateSelectedEntityType(null)
                    viewModel.searchNotes()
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

                    color = if (isSelected) Color.White else Color.Black,
                    modifier = Modifier
                        .background(
                            if (isSelected) Color.Black else Color.LightGray,
                            shape = MaterialTheme.shapes.small
                        )
                        .padding(8.dp)
                        .clickable {
                            viewModel.updateSelectedEntityType(entityType)
                            viewModel.searchNotes()
                        }
                )
            }

        }
        Spacer(Modifier)
    }
}

@Composable
fun NoteFilterView(viewModel: SearchNoteModel) {
    var showFilterSheet by remember { mutableStateOf(false) }
    val showPinned by viewModel.showPinned.collectAsState()

    Row(
        horizontalArrangement = Arrangement.Start,
        modifier = Modifier
            .padding(end = 8.dp)
            .width(24.dp)
    ) {
        IconButton(onClick = { showFilterSheet = true }) {
            Icon(
                imageVector = Icons.Filled.FilterList,
                contentDescription = "Filter",
            )
            if (showPinned) {
                Box(
                    modifier = Modifier
                        .offset(x = (8).dp, y = (-8).dp)
                        .size(6.dp)
                        .background(Color.Red, shape = CircleShape)
                )
            }
        }
    }

    if (showFilterSheet) {
        FilterSheetView(viewModel = viewModel, onDismissRequest = { showFilterSheet = false })
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FilterSheetView(viewModel: SearchNoteModel, onDismissRequest: () -> Unit) {
    val showPinned by viewModel.showPinned.collectAsState()
    val modalBottomSheetState = rememberModalBottomSheetState()


    ModalBottomSheet(
        onDismissRequest = onDismissRequest, sheetState = modalBottomSheetState,
    ) {
        Surface(
            shape = MaterialTheme.shapes.medium,
        ) {
            Column(
                modifier = Modifier.padding(16.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = "Filter",
                        style = MaterialTheme.typography.headlineMedium,
                        modifier = Modifier.weight(1f)
                    )
                    IconButton(onClick = onDismissRequest) {
                        Icon(
                            imageVector = Icons.Default.Close,
                            contentDescription = stringResource(R.string.close),
                            tint = Color.Gray
                        )
                    }
                }
                Spacer(modifier = Modifier.height(16.dp))
                Row(
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(text = stringResource(R.string.show_only_pinned))
                    Spacer(modifier = Modifier.weight(1f))
                    Switch(
                        checked = showPinned,
                        onCheckedChange = {
                            viewModel.updateShowPinned(it)
                            viewModel.searchNotes()
                        }
                    )
                }
            }
        }
    }
}

@Composable
fun NotesList(viewModel: SearchNoteModel) {
    val notes by viewModel.notes.collectAsState()
    val isRefreshing by viewModel.isLoading.collectAsState()

    SwipeRefresh(
        state = rememberSwipeRefreshState(isRefreshing),
        onRefresh = { viewModel.searchNotes() }
    ) {
        LazyColumn {
            items(notes) { note ->
                NoteCard(note = note)
                LaunchedEffect(note.id) {
                    if (note.id == notes.lastOrNull()?.id) {
                        viewModel.loadMoreNotes()
                    }
                }
            }
        }
    }
}
