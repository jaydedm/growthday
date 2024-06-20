package com.growthday.growthday.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.growthday.R
import com.growthday.growthday.models.ViewAllEntitiesModel
import com.growthday.growthday.services.api.FetchStatus
import com.growthday.growthday.navigation.LocalAuthNavController
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography
import com.growthday.growthday.views.EntityInfiniteScrollView
import kotlinx.coroutines.launch

val LocalViewAllModel = compositionLocalOf<ViewAllEntitiesModel> {
    error("No ViewAllEntitiesModel provided to ViewAllScreen")
}

@Composable
fun ViewAllScreen(entityType: EntityType) {
    val viewAllModel = ViewAllEntitiesModel()
    val entities = viewAllModel.allEntities.observeAsState()
    val status = viewAllModel.status.observeAsState()
    val scope = rememberCoroutineScope()

    LaunchedEffect(Unit) {
        viewAllModel.initialize(entityType)
    }

    CompositionLocalProvider(
        LocalViewAllModel provides viewAllModel
    ) {
        Box(
            Modifier
                .fillMaxSize()
                .background(color = MaterialTheme.colorScheme.background),
        ) {
            Column(
                Modifier.padding(vertical = 10.dp)
            ) {
                Header()
                when (status.value) {
                    FetchStatus.LOADING_DATA ->
                        Box(
                            modifier = Modifier.fillMaxSize(),
                            contentAlignment = Alignment.Center
                        ) {
                            CircularProgressIndicator()
                        }

                    FetchStatus.SUCCESS ->
                        EntityInfiniteScrollView(
                            entities = entities.value,
                            getNextBatch = {
                                scope.launch {
                                    viewAllModel.nextPage()
                                }
                            }
                        )

                    else ->
                        Box(
                            modifier = Modifier.fillMaxSize(),
                            contentAlignment = Alignment.TopCenter
                        ) {
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Text(
                                    text = stringResource(R.string.something_went_wrong),
                                )
                            }
                        }
                }
            }
        }
    }
}

@Composable
fun Header() {
    val viewAllModel = LocalViewAllModel.current
    val navController = LocalAuthNavController.current
    val entityType = viewAllModel.entityType.observeAsState()
    val entityTypeLabel = when (entityType.value) {
        EntityType.COURSE -> stringResource(R.string.courses)
        EntityType.REPLAY -> stringResource(R.string.replays)
        EntityType.DAILYFIRE -> TODO()
        EntityType.FEATURED_VIDEO -> TODO()
        EntityType.COURSE_LESSON -> TODO()
        EntityType.COURSE_CHAPTER -> TODO()
        else -> ""
    }
    Row(
        Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        IconButton(
            onClick = { navController.popBackStack() }
        ) {
            Icon(
                imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                contentDescription = stringResource(R.string.back_nav_content_desc)
            )
        }
        Text(
            text = entityTypeLabel,
            style = typography(TextVariant.Heading3),
            textAlign = TextAlign.Left
        )
    }
}
