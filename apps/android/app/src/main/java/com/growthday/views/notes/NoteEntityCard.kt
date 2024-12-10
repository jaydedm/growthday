package com.growthday.views.notes

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.KeyboardArrowRight
import androidx.compose.material.icons.filled.PushPin
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.Note
import com.amplifyframework.datastore.generated.model.NotePinnedState
import com.growthday.extensions.ActionContext
import com.growthday.extensions.act
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.services.api.queries.getEntity
import com.growthday.views.LocalPaywallProviderModel
import com.growthday.views.SkeletonCardView
import kotlinx.coroutines.launch

@Composable
fun NoteEntityCard(
    note: Note,
    showPin: Boolean,
    showChevron: Boolean,
    isClickable: Boolean = true
) {
    var entity by remember { mutableStateOf<Entity?>(null) }
    var course by remember { mutableStateOf<Entity?>(null) }
    var isLoading by remember { mutableStateOf(true) }
    var imageUrl by remember { mutableStateOf<String?>(null) }
    val coroutineScope = rememberCoroutineScope()
    val scope = rememberCoroutineScope()
    val playerModel = rememberPlayerViewModel()
    val context = LocalContext.current
    val paywallProvider = LocalPaywallProviderModel.current

    val entityTypeBadgeMap = mapOf(
        EntityType.DAILYFIRE to "DAILY FIRE",
        EntityType.REPLAY to "EVENT",
        EntityType.COURSE_LESSON to "COURSE",
        EntityType.COURSE to "COURSE"
    )

    LaunchedEffect(note.entityId) {
        coroutineScope.launch {
            entity = getEntity(slugId = note.entityId, withChildren = false)
            entity?.images?.firstOrNull()?.url?.let {
                imageUrl = it
            }
            entity?.rootEntityId?.let {
                course = getEntity(slugId = it, withChildren = false)
            }
            isLoading = false
        }
    }

    if (isLoading) {
        Row(
            modifier = Modifier
                .fillMaxWidth(),
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically
        ) {
            SkeletonCardView()
        }
    } else {
        entity?.let {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .wrapContentHeight()
                    .then(
                        if (isClickable && entity!!.entityType != EntityType.DAILYFIRE) {
                            Modifier.clickable {
                                scope.launch {
                                    it.act(
                                        ActionContext(
                                            playerModel = playerModel,
                                            appContext = context,
                                            paywallProvider = paywallProvider
                                        )
                                    )
                                }
                            }
                        } else {
                            Modifier
                        }
                    ),
                horizontalArrangement = Arrangement.Start,
                verticalAlignment = Alignment.CenterVertically
            ) {
                imageUrl?.let { url ->
                    AsyncImage(
                        model = url,
                        contentDescription = null,
                        contentScale = ContentScale.Fit,
                        modifier = Modifier
                            .width(114.dp)
                            .padding(end = 8.dp)
                            .clip(RoundedCornerShape(8.dp))
                    )
                }

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .wrapContentHeight()
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(4.dp))
                                .background(MaterialTheme.colorScheme.surfaceContainerLow)
                        ) {
                            Text(
                                text = entityTypeBadgeMap[it.entityType] ?: it.entityType.name,
                                style = MaterialTheme.typography.labelSmall,
                                color = Color.Gray,
                                modifier = Modifier.padding(4.dp)
                            )
                        }

                        if (showPin && note.pinnedState == NotePinnedState.PINNED) {
                            Spacer(modifier = Modifier.weight(1f))
                            Icon(
                                imageVector = Icons.Filled.PushPin,
                                contentDescription = "Filter",
                                modifier = Modifier
                                    .size(16.dp)
                                    .rotate(45F),

                                )
                        }
                    }

                    Spacer(modifier = Modifier.height(4.dp))

                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = course?.title ?: it.title,
                            style = MaterialTheme.typography.bodyLarge.copy(fontWeight = FontWeight.Medium)
                        )
                        if (showChevron) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Outlined.KeyboardArrowRight,
                                contentDescription = "",
                                tint = MaterialTheme.colorScheme.background,
                                modifier = Modifier
                            )
                        }
                    }

                    course?.let {
                        Text(
                            text = it.title,
                            style = MaterialTheme.typography.bodyMedium,
                            color = Color.Gray
                        )
                    }
                    Spacer(modifier = Modifier.height(2.dp))
                }
            }
        }
    }
}
