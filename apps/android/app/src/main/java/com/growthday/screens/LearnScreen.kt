package com.growthday.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccessTime
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import coil.compose.SubcomposeAsyncImage
import coil.compose.SubcomposeAsyncImageContent
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.R
import com.growthday.extensions.ActionContext
import com.growthday.extensions.act
import com.growthday.extensions.getImageUrl
import com.growthday.extensions.getPortraitImageUrl
import com.growthday.models.Challenge
import com.growthday.models.ChallengeWithProof
import com.growthday.models.LearnScreenModel
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.LocalRecentlyPlayedModel
import com.growthday.navigation.Screen
import com.growthday.services.api.FetchStatus
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Identifiers
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonType
import kotlinx.coroutines.launch

val LocalLearnModel =
    compositionLocalOf<LearnScreenModel> { error("No LearnScreenModel provided to Learn Stack") }

@Preview
@Composable
fun LearnScreen() {
    val learnModel: LearnScreenModel = viewModel()
    val courses by learnModel.courses.observeAsState()
    val replays by learnModel.replays.observeAsState()
    val challenges by learnModel.challenges.observeAsState()
    val courseFetchStatus by learnModel.courseFetchStatus.observeAsState(FetchStatus.LOADING_DATA)
    val replayFetchStatus by learnModel.replayFetchStatus.observeAsState(FetchStatus.LOADING_DATA)
    val challengesFetchStatus by learnModel.challengesFetchStatus.observeAsState(FetchStatus.LOADING_DATA)
    val authNavController = LocalAuthNavController.current

    CompositionLocalProvider(
        LocalLearnModel provides learnModel,
    ) {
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
                    RecentlyPlayedShelf()
                }
                item {
                    courses?.let {
                        Column(Modifier.padding(horizontal = 8.dp)) {
                            EntityShelfHeader(
                                entities = it,
                                title = stringResource(id = R.string.courses),
                                status = courseFetchStatus
                            )
                            when (courseFetchStatus) {
                                FetchStatus.LOADING_DATA ->
                                    LoadingIndicator()

                                FetchStatus.SUCCESS ->
                                    EntityShelf(entities = it)

                                else ->
                                    NoContentView()
                            }
                        }
                    }
                }
                item {
                    replays?.let {
                        Column(Modifier.padding(horizontal = 8.dp)) {
                            EntityShelfHeader(
                                entities = it,
                                title = stringResource(id = R.string.replays),
                                status = replayFetchStatus
                            )
                            when (replayFetchStatus) {
                                FetchStatus.LOADING_DATA ->
                                    LoadingIndicator()

                                FetchStatus.SUCCESS ->
                                    EntityShelf(entities = it)

                                else ->
                                    NoContentView()
                            }
                        }
                    }
                }
                item {
                    challenges?.let {
                        Column(Modifier.padding(horizontal = 8.dp)) {
                            ChallengeShelfHeader(
                                challenges = it.map { it.challenge },
                                title = stringResource(id = R.string.challenges_label),
                                status = challengesFetchStatus
                            )
                            when (challengesFetchStatus) {
                                FetchStatus.LOADING_DATA ->
                                    LoadingIndicator()

                                FetchStatus.SUCCESS ->
                                    ChallengeShelf(challengesWithProof = it) { challengeId ->
                                        authNavController.navigate("${Screen.Challenge.route}/$challengeId")
                                    }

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
private fun ChallengeShelf(
    challengesWithProof: List<ChallengeWithProof>,
    navigateToChallenge: (String) -> Unit,
) {
    LazyRow(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
        items(count = challengesWithProof.size) { item ->
            val challengeWithProof = challengesWithProof[item]
            challengeWithProof.challenge.getPortraitImageUrl()?.let { imageUrl ->
                NotStartedChallengeCard(
                    handleClick = navigateToChallenge,
                    imageUrl = imageUrl,
                    contentDescription = challengeWithProof.challenge.description.orEmpty(),
                    days = challengeWithProof.days,
                    joinCount = challengeWithProof.socialProof?.joinCount,
                    challengeId = challengeWithProof.challenge.slugId
                )
            }
        }
    }
}

@Composable
private fun EntityShelf(entities: List<Entity>) {
    val context = LocalContext.current
    val playerModel = rememberPlayerViewModel()
    LazyRow(
        Modifier
            .height(180.dp)
            .fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(15.dp)
    ) {
        items(count = entities.size) {
            entities[it].getImageUrl()?.let { imageUrl ->
                EntityCard(
                    handleClick = {
                        entities[it].act(
                            ActionContext(
                                appContext = context,
                                playerModel = playerModel
                            )
                        )
                    },
                    imageUrl = imageUrl,
                    contentDescription = entities[it].description
                )
            }
        }
    }
}

@Composable
private fun RecentlyPlayedShelf() {
    val recentlyPlayedModel = LocalRecentlyPlayedModel.current
    val recentlyPlayed by recentlyPlayedModel.recentlyPlayed.collectAsState()
    val playerModel = rememberPlayerViewModel()
    val context = LocalContext.current
    recentlyPlayed.let { recentlyPlayedItems ->
        if (recentlyPlayedItems.isNotEmpty()) {
            Column(Modifier.padding(horizontal = 8.dp)) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 6.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        text = stringResource(R.string.continue_watching),
                        style = typography(TextVariant.Heading3),
                        textAlign = TextAlign.Left
                    )
                }
                LazyRow(
                    Modifier
                        .height(180.dp)
                        .fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(15.dp)
                ) {
                    items(count = recentlyPlayedItems.size) {
                        recentlyPlayedItems[it].getImageUrl()?.let { imageUrl ->
                            EntityCard(
                                handleClick = {
                                    recentlyPlayedItems[it].act(
                                        ActionContext(
                                            appContext = context,
                                            playerModel = playerModel
                                        )
                                    )
                                },
                                imageUrl = imageUrl,
                                contentDescription = "" // TODO
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun EntityShelfHeader(entities: List<Entity>, title: String, status: FetchStatus) {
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
                Text(text = stringResource(R.string.view_all))
            }
        }
    }
}

@Composable
private fun ChallengeShelfHeader(challenges: List<Challenge>, title: String, status: FetchStatus) {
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
        if (status == FetchStatus.SUCCESS && challenges.isNotEmpty()) {
            Button(
                modifier = Modifier.height(35.dp),
                type = ButtonType.Ghost,
                onClick = {
                    scope.launch {
                        navController.navigate(
                            "${Screen.ViewAll.route}/${EntityType.CHALLENGE}"
                        )
                    }
                }
            ) {
                Text(text = stringResource(R.string.view_all))
            }
        }
    }
}

@Composable
private fun NotStartedChallengeCard(
    handleClick: (String) -> Unit,
    imageUrl: String,
    contentDescription: String,
    days: Int?,
    joinCount: Int?,
    challengeId: String,
) {
    Box(
        contentAlignment = Alignment.BottomStart,
        modifier = Modifier
            .width(240.dp)
            .clickable { handleClick(challengeId) }
    ) {
        SubcomposeAsyncImage(
            model = imageUrl,
            error = { /* TODO */ },
            success = {
                SubcomposeAsyncImageContent(
                    modifier = Modifier
                        .height(400.dp)
                        .clip(RoundedCornerShape(12.dp)),
                    contentScale = ContentScale.Crop
                )
            },
            contentDescription = contentDescription
        )

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    color = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.3f),
                    shape = RoundedCornerShape(bottomStart = 12.dp, bottomEnd = 12.dp)
                )
                .padding(vertical = 8.dp, horizontal = 12.dp),
            horizontalArrangement = Arrangement.Start,
            verticalAlignment = Alignment.CenterVertically
        ) {
            days?.let {
                if (it > 0) {
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.padding(horizontal = 4.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Default.AccessTime,
                            tint = MaterialTheme.colorScheme.surfaceContainerLowest,
                            contentDescription = null
                        )
                        Text(
                            text = "$it day${if (it > 1) "s" else ""}",
                            color = MaterialTheme.colorScheme.surfaceContainerLowest
                        )
                    }
                }
            }

            joinCount?.let {
                if (it > 0) {
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.padding(horizontal = 4.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Outlined.Person,
                            tint = MaterialTheme.colorScheme.surfaceContainerLowest,
                            contentDescription = null
                        )
                        Text(
                            text = "$it joined",
                            color = MaterialTheme.colorScheme.surfaceContainerLowest
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun EntityCard(
    handleClick: suspend () -> Unit,
    imageUrl: String,
    contentDescription: String,
) {
    val scope = rememberCoroutineScope()
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier.clickable {
            scope.launch {
                handleClick()
            }
        }
    ) {
        SubcomposeAsyncImage(
            model = imageUrl,
            error = { /* TODO */ },
            success = {
                SubcomposeAsyncImageContent(
                    modifier = Modifier
                        .height(180.dp)
                        .aspectRatio(16 / 9f)
                        .clip(RoundedCornerShape(12.dp)),
                )
            },
            contentDescription = contentDescription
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
