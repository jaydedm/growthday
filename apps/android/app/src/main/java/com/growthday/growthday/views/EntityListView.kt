package com.growthday.growthday.views

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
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
import com.growthday.growthday.models.MediaPlayerModel
import com.growthday.growthday.models.extensions.ActionContext
import com.growthday.growthday.models.extensions.act
import com.growthday.growthday.models.extensions.getImageUrl
import com.growthday.growthday.navigation.LocalAuthNavController
import kotlinx.coroutines.launch

@Composable
fun EntityListView(
    entities: List<Entity>?,
    getNextBatch: suspend () -> Unit,
) {
    val scope = rememberCoroutineScope()
    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.TopCenter) {
        LazyColumn(
            contentPadding = PaddingValues(horizontal = 16.dp),
        ) {
            entities?.let { items ->
                itemsIndexed(items) { index, item ->
                    EntityCard(entity = item).apply {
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
fun EntityCard(entity: Entity) {
    val navController = LocalAuthNavController.current
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .height(125.dp)
            .clickable {
                scope.launch {
                    entity.act(
                        ActionContext(
                            player = MediaPlayerModel,
                            appContext = context
                        )
                    )
                    navController.popBackStack()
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


