package com.growthday.views.player

import SocialProofViewModel
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.PrimaryTabRow
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.NoteParentType
import com.growthday.enums.Entitlement
import com.growthday.extensions.getCustomMetadata
import com.growthday.models.EntityLikesViewModel
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.views.EntityLikesView
import com.growthday.views.MediaNote
import com.growthday.views.chat.ChatListView
import com.growthday.views.comments.CommentListView

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MediaActionsTabView(navigateToPublicProfile: (String) -> Unit) {
    val playerModel = rememberPlayerViewModel()
    val socialProofViewModel: SocialProofViewModel = viewModel()
    val entityLikesViewModel: EntityLikesViewModel = viewModel()
    val currentMediaItem by playerModel.currentMediaItem.observeAsState(null)
    val (selectedTab, setSelectedTab) = remember { mutableStateOf<EntityActions?>(null) }

    LaunchedEffect(currentMediaItem) {
        currentMediaItem?.getCustomMetadata()?.entityType?.let { entityType ->
            setSelectedTab(
                when (entityType) {
                    EntityType.COURSE_LESSON -> EntityActions.Outline
                    EntityType.EVENT -> EntityActions.Chat
                    else -> EntityActions.Comments
                }
            )
        }
    }

    LaunchedEffect(currentMediaItem?.mediaId) {
        currentMediaItem?.mediaId?.let { id ->
            socialProofViewModel.getOrCreate(id)
        }
    }

    @Composable
    fun CommentsDetailsPanel() {
        Row(
            Modifier
                .fillMaxWidth()
                .fillMaxHeight()
                .imePadding(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center
        ) {
            if (currentMediaItem?.mediaId != null) {
                currentMediaItem?.getCustomMetadata()?.let { meta ->
                    val id = if (meta.entityType == EntityType.CHALLENGE_TASK_ITEM) {
                        meta.parentId
                    } else {
                        currentMediaItem!!.mediaId
                    }
                    CommentListView(
                        parentId = id.orEmpty(),
                        threadId = id.orEmpty(),
                        requiredEntitlements = Entitlement.baseSubscription,
                        showImagePicker = false,
                        navigateToPublicProfile = navigateToPublicProfile
                    )
                }
            }
        }
    }

    @Composable
    fun NotesDetailsPanel() {
        Row(
            Modifier
                .fillMaxWidth()
                .fillMaxHeight(),
            verticalAlignment = Alignment.Top,
            horizontalArrangement = Arrangement.Start

        ) {
            if (currentMediaItem?.mediaId != null) {
                currentMediaItem?.getCustomMetadata()?.let { meta ->
                    val id = if (meta.entityType == EntityType.CHALLENGE_TASK_ITEM) {
                        meta.parentId
                    } else {
                        currentMediaItem!!.mediaId
                    }
                    MediaNote(
                        parentId = id.orEmpty(),
                        parentType = NoteParentType.ENTITY,
                        entityType = meta.entityType
                    )
                }
            }
        }
    }

    @Composable
    fun ChatDetailsPanel() {
        Row(
            Modifier
                .fillMaxWidth()
                .fillMaxHeight()
                .imePadding(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center
        ) {
            currentMediaItem?.getCustomMetadata()?.let { meta ->
                ChatListView(meta.parentId.orEmpty())
            }
        }
    }

    if (selectedTab != null) {
        Column {
            PrimaryTabRow(
                selectedTab.value,
                containerColor = MaterialTheme.colorScheme.surfaceContainerLow
            ) {
                currentMediaItem?.getCustomMetadata()?.let { meta ->
                    val entries = when (meta.entityType) {
                        EntityType.EVENT -> EntityActions.entries.filter { it != EntityActions.Comments }
                        else -> EntityActions.entries.filter { it != EntityActions.Chat }
                    }
                    entries.forEach { tab ->
                        val shouldShowLikeButton =
                            (tab.value == 0 && meta.entityType != EntityType.COURSE_LESSON)
                        if (shouldShowLikeButton) {
                            EntityLikesView(
                                socialProofModel = socialProofViewModel,
                                entityLikesViewModel = entityLikesViewModel
                            )
                        } else {
                            Tab(
                                text = { Text(tab.name) },
                                selected = selectedTab == tab,
                                unselectedContentColor = MaterialTheme.colorScheme.onSurface,
                                onClick = { setSelectedTab(tab) }
                            )
                        }
                    }
                }
            }
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .fillMaxHeight(),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                when (selectedTab) {
                    EntityActions.Outline -> CourseOutlineView()
                    EntityActions.Comments -> CommentsDetailsPanel()
                    EntityActions.Chat -> ChatDetailsPanel()
                    EntityActions.Notes -> NotesDetailsPanel()
                }
            }
        }
    }
}

private enum class EntityActions(val value: Int) {
    Outline(0),
    Comments(1),
    Chat(1),
    Notes(2),
}
