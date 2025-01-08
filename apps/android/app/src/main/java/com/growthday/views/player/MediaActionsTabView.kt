package com.growthday.views.player

import SocialProofViewModel
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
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
    val type = currentMediaItem?.getCustomMetadata()?.entityType

    LaunchedEffect(currentMediaItem) {
        type?.let { entityType ->
            val initialTab = when (entityType) {
                EntityType.EVENT -> EntityActions.EventEntityActions.Chat
                EntityType.COURSE_LESSON -> EntityActions.RegularEntityActions.Outline
                else -> EntityActions.RegularEntityActions.Comments
            }
            setSelectedTab(initialTab)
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
                .navigationBarsPadding()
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
                selectedTabIndex = getActionsForEntityType(
                    type ?: EntityType.COURSE_LESSON
                ).indexOf(selectedTab),
                containerColor = MaterialTheme.colorScheme.background
            ) {
                currentMediaItem?.getCustomMetadata()?.let { meta ->
                    val entries = getActionsForEntityType(meta.entityType)
                    entries.forEach { tab ->
                        val shouldShowLikeButton =
                            (tab.value == 0 && meta.entityType != EntityType.COURSE_LESSON)

                        if (shouldShowLikeButton && meta.entityType != EntityType.EVENT) {
                            EntityLikesView(
                                socialProofModel = socialProofViewModel,
                                entityLikesViewModel = entityLikesViewModel
                            )
                        } else {
                            Tab(
                                text = { Text(tab::class.simpleName.orEmpty()) },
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
            ) {
                when (selectedTab) {
                    is EntityActions.RegularEntityActions.Outline -> CourseOutlineView()
                    is EntityActions.RegularEntityActions.Comments -> CommentsDetailsPanel()
                    is EntityActions.EventEntityActions.Chat -> ChatDetailsPanel()
                    is EntityActions.RegularEntityActions.Notes,
                    is EntityActions.EventEntityActions.Notes -> NotesDetailsPanel()
                }
            }
        }
    }
}

fun getActionsForEntityType(entityType: EntityType): List<EntityActions> {
    return when (entityType) {
        EntityType.EVENT -> listOf(
            EntityActions.EventEntityActions.Chat,
            EntityActions.EventEntityActions.Notes
        )

        else -> listOf(
            EntityActions.RegularEntityActions.Outline,
            EntityActions.RegularEntityActions.Comments,
            EntityActions.RegularEntityActions.Notes
        )
    }
}

sealed interface EntityActions {
    val value: Int

    sealed class RegularEntityActions(override val value: Int) : EntityActions {
        object Outline : RegularEntityActions(0)
        object Comments : RegularEntityActions(1)
        object Notes : RegularEntityActions(2)
    }

    sealed class EventEntityActions(override val value: Int) : EntityActions {
        object Chat : EventEntityActions(0)
        object Notes : EventEntityActions(2)
    }
}
