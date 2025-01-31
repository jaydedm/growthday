package com.growthday.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccessTime
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.remember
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
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.navigation.NavHostController
import coil.compose.SubcomposeAsyncImage
import coil.compose.SubcomposeAsyncImageContent
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.growthday.R
import com.growthday.enums.LearnType
import com.growthday.extensions.ActionContext
import com.growthday.extensions.act
import com.growthday.extensions.getImageUrl
import com.growthday.extensions.getPortraitImageUrl
import com.growthday.models.ChallengeWithProof
import com.growthday.models.Event
import com.growthday.models.LearnScreenModel
import com.growthday.models.SearchModel
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.models.state.EventRSVPState
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.services.analytics.ElementVisible
import com.growthday.services.api.FetchStatus
import com.growthday.services.api.queries.Recommendation
import com.growthday.services.api.queries.SearchHit
import com.growthday.services.api.queries.getEntity
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Identifiers
import com.growthday.utils.PlayerAwareScaffold
import com.growthday.views.LocalPaywallProviderModel
import com.growthday.views.event.EventCard
import com.growthday.views.learn.EntityCard
import com.growthday.views.learn.LearnSearchView
import com.growthday.views.learn.LearnToolbar
import com.growthday.views.learn.RecentlyPlayedShelf
import com.growthday.views.learn.SearchContent
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonType
import kotlinx.coroutines.launch

val LocalLearnModel =
    compositionLocalOf<LearnScreenModel> { error("No LearnScreenModel provided to Learn Stack") }

@Preview
@Composable
fun LearnScreen(
    entityId: String? = null,
    childEntityId: String? = null,
) {
    val context = LocalContext.current
    val paywallProvider = LocalPaywallProviderModel.current
    val learnModel: LearnScreenModel = hiltViewModel()
    val searchModel = remember { SearchModel() }

    val recentlyPlayed by learnModel.recentlyPlayed.collectAsState()
    val playerModel = rememberPlayerViewModel()

    val courses by learnModel.courses.observeAsState()
    val replays by learnModel.replays.observeAsState()
    val challenges by learnModel.challenges.observeAsState()
    val events by learnModel.events.observeAsState()
    val topPicks by learnModel.topPicks.observeAsState()
    val trending by learnModel.trending.observeAsState()
    val popular by learnModel.popular.observeAsState()
    val masterclass by learnModel.masterclass.observeAsState()
    val ultra by learnModel.ultra.observeAsState()
    val chpc by learnModel.chpc.observeAsState()

    val courseFetchStatus by learnModel.courseFetchStatus.observeAsState(FetchStatus.LOADING_DATA)
    val replayFetchStatus by learnModel.replayFetchStatus.observeAsState(FetchStatus.LOADING_DATA)
    val challengesFetchStatus by learnModel.challengesFetchStatus.observeAsState(FetchStatus.LOADING_DATA)
    val eventsFetchStatus by learnModel.eventsFetchStatus.observeAsState(FetchStatus.LOADING_DATA)
    val topPicksFetchStatus by learnModel.topPicksFetchStatus.observeAsState(FetchStatus.LOADING_DATA)
    val trendingFetchStatus by learnModel.trendingFetchStatus.observeAsState(FetchStatus.LOADING_DATA)
    val popularFetchStatus by learnModel.popularFetchStatus.observeAsState(FetchStatus.LOADING_DATA)
    val masterclassFetchStatus by learnModel.masterclassFetchStatus.observeAsState(FetchStatus.LOADING_DATA)
    val ultraFetchStatus by learnModel.ultraFetchStatus.observeAsState(FetchStatus.LOADING_DATA)
    val chcpFetchStatus by learnModel.chpcFetchStatus.observeAsState(FetchStatus.LOADING_DATA)

    val authNavController = LocalAuthNavController.current
    val searchResults by searchModel.searchResults.observeAsState(emptyList())
    val searchStatus by searchModel.status.observeAsState(FetchStatus.NO_QUERY)
    val isSearching = searchModel.query.value.isNotEmpty()
    val debouncedQuery = searchModel.debouncedQuery

    // Handle deeplinks to playable entities
    LaunchedEffect(entityId, childEntityId) {
        val entity = if (!childEntityId.isNullOrBlank()) {
            getEntity(childEntityId)
        } else if (!entityId.isNullOrBlank()) {
            getEntity(entityId)
        } else
            null
        entity?.apply {
            act(
                ActionContext(
                    appContext = context,
                    playerModel = playerModel,
                    paywallProvider = paywallProvider
                )
            )
        }
    }

    PlayerAwareScaffold(
        topBar = { LearnToolbar(authNavController) }
    ) { paddingValues ->
        CompositionLocalProvider(LocalLearnModel provides learnModel) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier
                    .fillMaxSize()
                    .padding(top = paddingValues.calculateTopPadding())
                    .padding(start = 16.dp)
                    .testTag(Identifiers.Screens.Learn.title)
            ) {
                LearnContent(
                    isSearching = isSearching,
                    searchStatus = searchStatus,
                    searchResults = searchResults,
                    searchModel = searchModel,
                    debouncedQuery = debouncedQuery,
                    events = events,
                    eventsFetchStatus = eventsFetchStatus,
                    authNavController = authNavController,
                    recentlyPlayed = recentlyPlayed,
                    replays = replays,
                    replayFetchStatus = replayFetchStatus,
                    courses = courses,
                    courseFetchStatus = courseFetchStatus,
                    challenges = challenges,
                    challengesFetchStatus = challengesFetchStatus,
                    topPicks = topPicks,
                    topPicksFetchStatus = topPicksFetchStatus,
                    trending = trending,
                    trendingFetchStatus = trendingFetchStatus,
                    popular = popular,
                    popularFetchStatus = popularFetchStatus,
                    masterclass = masterclass,
                    masterclassFetchStatus = masterclassFetchStatus,
                    ultra = ultra,
                    ultraFetchStatus = ultraFetchStatus,
                    chcp = chpc,
                    chcpFetchStatus = chcpFetchStatus
                )
            }
        }
    }

}

@Composable
private fun LearnContent(
    isSearching: Boolean,
    searchStatus: FetchStatus?,
    searchResults: List<Entity>?,
    searchModel: SearchModel,
    debouncedQuery: MutableState<String>,
    events: List<Event>?,
    eventsFetchStatus: FetchStatus?,
    authNavController: NavHostController,
    recentlyPlayed: List<RecentlyPlayed>?,
    replays: List<SearchHit>?,
    replayFetchStatus: FetchStatus,
    courses: List<SearchHit>?,
    courseFetchStatus: FetchStatus,
    challenges: List<ChallengeWithProof>?,
    challengesFetchStatus: FetchStatus?,
    topPicks: List<Recommendation>?,
    topPicksFetchStatus: FetchStatus,
    trending: List<Recommendation>?,
    trendingFetchStatus: FetchStatus,
    popular: List<Recommendation>?,
    popularFetchStatus: FetchStatus,
    masterclass: List<SearchHit>?,
    masterclassFetchStatus: FetchStatus,
    ultra: List<SearchHit>?,
    ultraFetchStatus: FetchStatus,
    chcp: List<SearchHit>?,
    chcpFetchStatus: FetchStatus,
) {
    Column(
        verticalArrangement = Arrangement.spacedBy(8.dp),
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
    ) {
        Spacer(modifier = Modifier.padding(vertical = 3.dp))
        LearnSearchView(searchModel = searchModel, debouncedQuery = debouncedQuery)
        if (isSearching) {
            SearchContent(
                searchStatus = searchStatus,
                debouncedQuery = debouncedQuery,
                searchResults = searchResults,
                searchModel = searchModel
            )
        } else {
            recentlyPlayed?.let {
                if (it.isNotEmpty()) {
                    Spacer(modifier = Modifier.padding(top = 8.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            text = stringResource(R.string.continue_learning),
                            style = typography(TextVariant.Heading3),
                            textAlign = TextAlign.Left
                        )
                    }
                    RecentlyPlayedShelf(
                        recentlyPlayed = it,
                        modifier = Modifier.height(180.dp)
                    )
                }
            }
            events?.let { eventsList ->
                if (eventsList.isNotEmpty()) {
                    Spacer(modifier = Modifier.padding(top = 24.dp))
                    EventsShelfHeader()
                    when (eventsFetchStatus) {
                        FetchStatus.LOADING_DATA -> LoadingIndicator()
                        FetchStatus.SUCCESS -> EventShelf(
                            events = eventsList,
                            onNavigateToDetails = {
                                authNavController.navigate("${Screen.EventDetails.route}/$it")
                            }
                        )

                        else -> NoContentView()
                    }
                }
            }
            replays?.let {
                Spacer(modifier = Modifier.padding(top = 24.dp))
                EntityShelfHeader(
                    hasData = it.isNotEmpty(),
                    status = replayFetchStatus,
                    title = stringResource(R.string.latest_classes),
                    typeNavArg = LearnType.REPLAY.navArg
                )
                when (replayFetchStatus) {
                    FetchStatus.LOADING_DATA -> LoadingIndicator()
                    FetchStatus.SUCCESS -> EntityShelf(hits = it)
                    else -> NoContentView()
                }
            }
            courses?.let {
                Spacer(modifier = Modifier.padding(top = 24.dp))
                EntityShelfHeader(
                    hasData = it.isNotEmpty(),
                    status = courseFetchStatus,
                    title = stringResource(id = R.string.courses),
                    typeNavArg = LearnType.COURSE.navArg
                )
                when (courseFetchStatus) {
                    FetchStatus.LOADING_DATA -> LoadingIndicator()
                    FetchStatus.SUCCESS -> EntityShelf(hits = it)
                    else -> NoContentView()
                }
            }
            topPicks?.let {
                if (topPicks.isNotEmpty()) {
                    Spacer(modifier = Modifier.padding(top = 24.dp))
                    RecommendedShelfHeader(
                        title = stringResource(R.string.top_picks_for_you),
                    )
                    when (topPicksFetchStatus) {
                        FetchStatus.LOADING_DATA -> LoadingIndicator()
                        FetchStatus.SUCCESS -> RecommendedShelf(items = it)
                        else -> NoContentView()
                    }
                }
            }
            popular?.let {
                if (popular.isNotEmpty()) {
                    Spacer(modifier = Modifier.padding(top = 24.dp))
                    RecommendedShelfHeader(
                        title = stringResource(R.string.popular),
                    )
                    when (popularFetchStatus) {
                        FetchStatus.LOADING_DATA -> LoadingIndicator()
                        FetchStatus.SUCCESS -> RecommendedShelf(items = it)
                        else -> NoContentView()
                    }
                }
            }
            trending?.let {
                if (trending.isNotEmpty()) {
                    Spacer(modifier = Modifier.padding(top = 24.dp))
                    RecommendedShelfHeader(
                        title = stringResource(R.string.trending),
                    )
                    when (trendingFetchStatus) {
                        FetchStatus.LOADING_DATA -> LoadingIndicator()
                        FetchStatus.SUCCESS -> RecommendedShelf(items = it)
                        else -> NoContentView()
                    }
                }
            }
            masterclass?.let {
                if (masterclass.isNotEmpty()) {
                    Spacer(modifier = Modifier.padding(top = 24.dp))
                    EntityShelfHeader(
                        hasData = masterclass.isNotEmpty(),
                        status = masterclassFetchStatus,
                        title = stringResource(R.string.masterclass_series),
                        typeNavArg = LearnType.MASTERCLASS.navArg
                    )
                    when (masterclassFetchStatus) {
                        FetchStatus.LOADING_DATA -> LoadingIndicator()
                        FetchStatus.SUCCESS -> EntityShelf(hits = it)
                        else -> NoContentView()
                    }
                }
            }
            challenges?.let {
                Spacer(modifier = Modifier.padding(top = 24.dp))
                ChallengeShelfHeader()
                when (challengesFetchStatus) {
                    FetchStatus.LOADING_DATA -> LoadingIndicator()
                    FetchStatus.SUCCESS ->
                        ChallengeShelf(challengesWithProof = it) { challengeId ->
                            authNavController.navigate("${Screen.Challenge.route}/$challengeId")
                        }

                    else -> NoContentView()
                }
            }
            ultra?.let {
                if (ultra.isNotEmpty()) {
                    Spacer(modifier = Modifier.padding(top = 24.dp))
                    EntityShelfHeader(
                        hasData = ultra.isNotEmpty(),
                        status = ultraFetchStatus,
                        title = stringResource(R.string.ultra_courses),
                        typeNavArg = LearnType.ULTRA.navArg
                    )
                    when (ultraFetchStatus) {
                        FetchStatus.LOADING_DATA -> LoadingIndicator()
                        FetchStatus.SUCCESS -> EntityShelf(hits = it)
                        else -> NoContentView()
                    }
                }
            }
            chcp?.let {
                if (chcp.isNotEmpty()) {
                    Spacer(modifier = Modifier.padding(top = 24.dp))
                    EntityShelfHeader(
                        hasData = chcp.isNotEmpty(),
                        status = chcpFetchStatus,
                        title = stringResource(R.string.chpc_courses),
                        typeNavArg = LearnType.CHPC.navArg
                    )
                    when (chcpFetchStatus) {
                        FetchStatus.LOADING_DATA -> LoadingIndicator()
                        FetchStatus.SUCCESS -> EntityShelf(hits = it)
                        else -> NoContentView()
                    }
                }
            }
            Spacer(modifier = Modifier.padding(vertical = 6.dp))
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
                    challengeId = challengeWithProof.challenge.id
                )
            }
        }
    }
}

@Composable
private fun RecommendedShelf(items: List<Recommendation>) {
    val context = LocalContext.current
    val playerModel = rememberPlayerViewModel()
    val paywallProvider = LocalPaywallProviderModel.current
    LazyRow(
        Modifier
            .height(180.dp)
            .fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(15.dp)
    ) {
        itemsIndexed(items) { index, recommendation ->
            recommendation.item.getImageUrl()?.let { imageUrl ->
                LaunchedEffect(Unit) {
                    AnalyticsService.track(
                        ElementVisible(
                            elementId = recommendation.item.id,
                            type = ElementType.CARD,
                            index = index,
                            parentId = "recommendations-entity-carousel",
                            name = recommendation.item.title,
                            interactionSessionId = recommendation.recommendationId
                        )
                    )
                }
                EntityCard(
                    handleClick = {
                        AnalyticsService.track(
                            Click(
                                elementId = recommendation.item.id,
                                type = ElementType.CARD,
                                index = index,
                                parentId = "recommendations-entity-carousel",
                                name = recommendation.item.title,
                                interactionSessionId = recommendation.recommendationId
                            )
                        )
                        recommendation.item.act(
                            ActionContext(
                                appContext = context,
                                playerModel = playerModel,
                                paywallProvider = paywallProvider
                            ),
                            recommendation.recommendationId
                        )
                    },
                    imageUrl = imageUrl,
                    contentDescription = recommendation.item.description
                )
            }
        }
    }
}

@Composable
fun EventShelf(
    events: List<Event>,
    onNavigateToDetails: (String) -> Unit,
    viewModel: LearnScreenModel = hiltViewModel(),
) {
    val rsvpStates by viewModel.eventRSVPStates.collectAsState()
    LazyRow(horizontalArrangement = Arrangement.spacedBy(15.dp)) {
        items(events) { event ->
            val rsvpState = rsvpStates[event.id] ?: EventRSVPState(eventId = event.id)
            EventCard(
                event = event,
                rsvpState = rsvpState,
                onRsvp = viewModel::rsvpEvent,
                onNavigateToDetails = onNavigateToDetails
            )
        }
    }
}

private fun navigateToViewAll(
    navController: NavHostController,
    entityType: String,
) {
    navController.navigate(
        Screen.ViewAll.createRoute(mapOf("entityType" to entityType))
    )
}

@Composable
private fun EntityShelfHeader(
    hasData: Boolean,
    status: FetchStatus,
    title: String,
    typeNavArg: String
) {
    val navController = LocalAuthNavController.current
    val scope = rememberCoroutineScope()
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            text = title,
            style = typography(TextVariant.Heading3),
            textAlign = TextAlign.Left
        )
        if (status == FetchStatus.SUCCESS && hasData) {
            Button(
                modifier = Modifier
                    .height(35.dp)
                    .padding(end = 16.dp),
                type = ButtonType.Ghost,
                onClick = {
                    scope.launch {
                        navigateToViewAll(
                            navController = navController,
                            entityType = typeNavArg,
                        )
                    }
                }
            ) {
                ViewAllLabel()
            }
        }
    }
}

@Composable
private fun EntityShelf(hits: List<SearchHit>) {
    val context = LocalContext.current
    val paywallProvider = LocalPaywallProviderModel.current
    val playerModel = rememberPlayerViewModel()
    LazyRow(
        Modifier
            .height(180.dp)
            .fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(15.dp)
    ) {
        items(count = hits.size) {
            val entity = hits[it]._source
            entity?.getImageUrl()?.let { imageUrl ->
                EntityCard(
                    handleClick = {
                        entity.act(
                            ActionContext(
                                appContext = context,
                                playerModel = playerModel,
                                paywallProvider = paywallProvider
                            )
                        )
                    },
                    imageUrl = imageUrl,
                    contentDescription = entity.description
                )
            }
        }
    }
}

@Composable
fun RecommendedShelfHeader(title: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            text = title,
            style = typography(TextVariant.Heading3),
            textAlign = TextAlign.Left
        )
    }
}

@Composable
private fun ViewAllLabel() {
    Text(
        text = stringResource(R.string.view_all),
        style = typography(TextVariant.ButtonSmall),
        color = MaterialTheme.colorScheme.tertiary
    )
}

@Composable
private fun ChallengeShelfHeader() {
    val navController = LocalAuthNavController.current
    val scope = rememberCoroutineScope()
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            text = stringResource(id = R.string.challenges_label),
            style = typography(TextVariant.Heading3),
            textAlign = TextAlign.Left
        )
        Button(
            modifier = Modifier
                .height(35.dp)
                .padding(end = 16.dp),
            type = ButtonType.Ghost,
            onClick = {
                scope.launch {
                    navController.navigate(Screen.ViewAllChallenges.route)
                }
            }
        ) {
            ViewAllLabel()
        }
    }
}

@Composable
private fun EventsShelfHeader() {
    val navController = LocalAuthNavController.current
    val scope = rememberCoroutineScope()
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            text = stringResource(id = R.string.upcoming_workshops),
            style = typography(TextVariant.Heading3),
            textAlign = TextAlign.Left
        )
        Button(
            modifier = Modifier
                .height(35.dp)
                .padding(end = 16.dp),
            type = ButtonType.Ghost,
            onClick = {
                scope.launch {
                    navController.navigate(Screen.ViewAllEvents.route)
                }
            }
        ) {
            ViewAllLabel()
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
fun LoadingIndicator() {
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
fun NoContentView() {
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
