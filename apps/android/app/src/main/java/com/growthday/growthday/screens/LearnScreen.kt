package com.growthday.growthday.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Spacer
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
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableStateOf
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
import com.growthday.growthday.R
import com.growthday.growthday.models.LearnScreenModel
import com.growthday.growthday.models.Entity
import com.growthday.growthday.models.MediaPlayerModel
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography
import com.growthday.growthday.utils.Identifiers

private val LocalDataLoading =
    compositionLocalOf<MutableState<Boolean>> { error("No Learn Screen loading state provided") }

@Preview
@Composable
fun LearnScreen() {
    val learnData = LearnScreenModel()
    val courses = learnData.courses.observeAsState()
    val replays = learnData.replays.observeAsState()

    CompositionLocalProvider(
        LocalDataLoading provides mutableStateOf(true)
    ) {
        val isLoading = LocalDataLoading.current
        LaunchedEffect(Unit) {
            learnData.initialize()
            isLoading.value = false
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
                    courses.value?.let { MediaShelf(entities = it, shelfTitle = stringResource(R.string.courses)) }
                }
                item {
                    replays.value?.let { MediaShelf(entities = it, shelfTitle = stringResource(R.string.replays)) }
                }
            }
        }
    }
}

@Composable
fun MediaShelf(entities: List<Entity>, shelfTitle: String) {
    val isLoading = LocalDataLoading.current.value
    Column(Modifier.padding(horizontal = 8.dp)) {
        Text(
            text = shelfTitle,
            style = typography(TextVariant.Heading3),
            textAlign = TextAlign.Left
        )
        Spacer(modifier = Modifier.padding(vertical = 2.dp))
        if (isLoading) {
            Box(
                modifier =
                Modifier
                    .height(180.dp)
                    .fillMaxWidth(),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator(color = MaterialTheme.colorScheme.onSurface)
            }
        } else {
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
    }
}

@Composable
fun MediaCard(entity: Entity) {
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier.clickable {
            MediaPlayerModel.addEntities(entity)
        }
    ) {
        SubcomposeAsyncImage(
            model = entity.images.items.first().url,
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
