package com.growthday.views

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import coil.compose.SubcomposeAsyncImage
import coil.compose.SubcomposeAsyncImageContent
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.extensions.ActionContext
import com.growthday.extensions.act
import com.growthday.extensions.getImageUrl
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import kotlinx.coroutines.launch

@Composable
fun EntityInfiniteScrollView(
    entities: List<Entity>?,
    getNextBatch: suspend () -> Unit,
) {
    val scope = rememberCoroutineScope()
    Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.TopCenter) {
        LazyColumn(
            contentPadding = PaddingValues(horizontal = 16.dp),
        ) {
            entities?.let { items ->
                itemsIndexed(items) { index, item ->
                    EntityInfiniteScrollCard(entity = item).apply {
                        if (index == entities.size - 5) {
                            scope.launch {
                                getNextBatch()
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun EntityInfiniteScrollViewAlt(
    entities: List<Entity>?,
    getNextBatch: suspend () -> Unit,
) {
    val scope = rememberCoroutineScope()
    Column(modifier = Modifier.fillMaxSize()) {
        entities?.forEachIndexed { index, entity ->
            EntityInfiniteScrollCard(entity = entity).apply {
                if (index == entities.size - 5) {
                    scope.launch {
                        getNextBatch()
                    }
                }
            }
        }
    }
}

@Composable
fun EntityInfiniteScrollCard(entity: Entity) {
    val navController = LocalAuthNavController.current
    val authNavController = LocalAuthNavController.current

    val playerModel = rememberPlayerViewModel()
    val paywallProvider = LocalPaywallProviderModel.current
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .height(125.dp)
            .clickable {
                when (entity.entityType) {
                    EntityType.CHALLENGE -> {
                        authNavController.navigate("${Screen.Challenge.route}/${entity.id}")
                    }

                    EntityType.EVENT -> {
                        authNavController.navigate("${Screen.EventDetails.route}/${entity.id}")
                    }

                    else -> {
                        scope.launch {
                            entity.act(
                                ActionContext(
                                    playerModel = playerModel,
                                    appContext = context,
                                    paywallProvider = paywallProvider
                                )
                            )
                            navController.popBackStack()
                        }
                    }
                }
            }
    ) {
        SubcomposeAsyncImage(
            model = entity.getImageUrl(),
            loading = { CircularProgressIndicator() },
            error = { /* TODO */ },
            success = {
                SubcomposeAsyncImageContent(
                    modifier = Modifier
                        .fillMaxWidth(0.4f)
                        .clip(RoundedCornerShape(12.dp)),
                )
            },
            contentDescription = entity.description
        )
        Spacer(modifier = Modifier.padding(8.dp))
        Text(
            text = entity.title
        )
    }
}


