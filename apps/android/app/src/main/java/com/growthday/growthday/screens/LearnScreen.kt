package com.growthday.growthday.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import coil.compose.SubcomposeAsyncImage
import coil.compose.SubcomposeAsyncImageContent
import com.amplifyframework.datastore.generated.model.Entity
import com.growthday.growthday.R
import com.growthday.growthday.models.LearnScreenModel
import com.growthday.growthday.models.MediaPlayerModel
import com.growthday.growthday.models.extensions.ActionContext
import com.growthday.growthday.services.api.FetchStatus
import com.growthday.growthday.models.extensions.act
import com.growthday.growthday.models.extensions.getImageUrl
import com.growthday.growthday.navigation.LocalAuthNavController
import com.growthday.growthday.navigation.Screen
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography
import com.growthday.growthday.utils.Identifiers
import com.growthday.growthday.views.modifiers.Button
import com.growthday.growthday.views.modifiers.ButtonType
import kotlinx.coroutines.launch

val LocalLearnModel =
    compositionLocalOf<LearnScreenModel> { error("No LearnScreenModel provided to Learn Stack") }

@Preview
@Composable
fun LearnScreen() {
    val learnModel = LearnScreenModel()
    val courses = learnModel.courses.observeAsState()
    val replays = learnModel.replays.observeAsState()
    val courseFetchStatus = learnModel.courseFetchStatus.observeAsState(FetchStatus.LOADING_DATA)
    val replayFetchStatus = learnModel.replayFetchStatus.observeAsState(FetchStatus.LOADING_DATA)

    CompositionLocalProvider(
        LocalLearnModel provides learnModel,
    ) {
        LaunchedEffect(Unit) {
            learnModel.initialize()
        }
        Box(
            Modifier
                .fillMaxSize()
                .testTag(Identifiers.Screens.Learn.title)
        ) {
            LazyColumn(
                verticalArrangement = Arrangement.spacedBy(10.dp),
                contentPadding = PaddingValues(vertical = 10.dp),
                modifier = Modifier
                    .fillMaxSize()
            ) {
                item {
                    courses.value?.let {
                        Column(Modifier.padding(horizontal = 8.dp)) {
                            ShelfHeader(
                                entities = it,
                                title = stringResource(id = R.string.courses),
                                status = courseFetchStatus.value
                            )
                            when (courseFetchStatus.value) {
                                FetchStatus.LOADING_DATA ->
                                    LoadingIndicator()

                                FetchStatus.SUCCESS ->
                                    LearnShelf(entities = it)

                                else ->
                                    NoContentView()
                            }
                        }
                    }
                }
                item {
                    replays.value?.let {
                        Column(Modifier.padding(horizontal = 8.dp)) {
                            ShelfHeader(
                                entities = it,
                                title = stringResource(id = R.string.replays),
                                status = replayFetchStatus.value
                            )
                            when (replayFetchStatus.value) {
                                FetchStatus.LOADING_DATA ->
                                    LoadingIndicator()

                                FetchStatus.SUCCESS ->
                                    LearnShelf(entities = it)

                                else ->
                                    NoContentView()
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun LearnShelf(entities: List<Entity>) {
    LazyRow(
        Modifier
            .height(180.dp)
            .fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(15.dp)
    ) {
        items(count = entities.size) {
            MediaCard(entity = entities[it])
        }
    }
}

@Composable
fun ShelfHeader(entities: List<Entity>, title: String, status: FetchStatus) {
    val navController = LocalAuthNavController.current
    val scope = rememberCoroutineScope()
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(bottom = 6.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            text = title,
            style = typography(TextVariant.Heading3),
            textAlign = TextAlign.Left
        )
        if (status == FetchStatus.SUCCESS && entities.isNotEmpty()) {
            val entityType = entities.first().entityType.name
            Button(
                modifier = Modifier
                    .height(35.dp),
                type = ButtonType.Ghost,
                onClick = {
                    scope.launch {
                        navController.navigate(
                            "${Screen.ViewAll.route}/$entityType"
                        )
                    }
                }
            ) {
                Text(text = stringResource(R.string.view_all)) // TODO: String resource
            }
        }
    }
}

@Composable
fun MediaCard(entity: Entity) {
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier.clickable {
            scope.launch {
                entity.act(
                    ActionContext(
                        player = MediaPlayerModel,
                        appContext = context
                    )
                )
            }
        }
    ) {
        SubcomposeAsyncImage(
            model = entity.getImageUrl(),
            error = { /* TODO */ },
            success = {
                SubcomposeAsyncImageContent(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp)),
                )
            },
            contentDescription = entity.description
        )
    }
}

@Composable
private fun LoadingIndicator() {
    Box(
        modifier =
        Modifier
            .height(180.dp)
            .fillMaxWidth(),
        contentAlignment = Alignment.Center
    ) {
        CircularProgressIndicator(color = MaterialTheme.colorScheme.onSurface)
    }
}

@Composable
private fun NoContentView() {
    Box(
        modifier =
        Modifier
            .height(180.dp)
            .fillMaxWidth(),
        contentAlignment = Alignment.Center
    ) {
        Text(text = "No content") // TODO - Sad Cloud placeholder image instead
    }
}
