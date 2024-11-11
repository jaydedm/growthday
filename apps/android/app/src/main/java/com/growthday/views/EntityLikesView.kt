package com.growthday.views

import SocialProofViewModel
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.growthday.models.EntityLikesViewModel
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.util.Date

@Composable
fun EntityLikesView(
    socialProofModel: SocialProofViewModel,
    entityLikesViewModel: EntityLikesViewModel,
    themeVariant: EntityLikesThemeVariant = EntityLikesThemeVariant.Normal
) {
    val lastLikeTap = remember { mutableStateOf<Date?>(null) }
    val likesCount = entityLikesViewModel.likesCount.collectAsState()
    val userLikesEntity = entityLikesViewModel.userLikesEntity.collectAsState()
    val socialProof = socialProofModel.socialProof.collectAsState()
    val scope = rememberCoroutineScope()

    fun handleLike() {
        lastLikeTap.value = Date()

        if (userLikesEntity.value) {
            entityLikesViewModel.likesCount.update { oldCount -> oldCount - 1 }
        } else {
            entityLikesViewModel.likesCount.update { oldCount -> oldCount + 1 }
        }

        entityLikesViewModel.userLikesEntity.update { oldValue -> !oldValue }

        scope.launch {
            delay(3000)
            if (Date().time - (lastLikeTap.value?.time ?: 0) < 3000) {
                return@launch
            }

            if (userLikesEntity.value) {
                socialProof.value?.let { socialProof ->
                    entityLikesViewModel.createEntityLike(socialProof)
                }
            } else {
                socialProof.value?.let { socialProof ->
                    entityLikesViewModel.deleteEntityLike(socialProof)
                }
            }
        }
    }

    LaunchedEffect(socialProof.value?.parentId) {
        socialProof.value?.parentId?.let { parentId ->
            entityLikesViewModel.getUserLikes(parentId)
            entityLikesViewModel.getLikesCount(socialProof.value!!)
            entityLikesViewModel.unsubscribe()
            entityLikesViewModel.subscribe(parentId)
        }
    }

    Row(
        horizontalArrangement = Arrangement.Center,
        verticalAlignment = Alignment.CenterVertically
    ) {
        val tint =
            if (themeVariant == EntityLikesThemeVariant.Normal) MaterialTheme.colorScheme.secondary else MaterialTheme.colorScheme.onSecondary
        val textColor =
            if (themeVariant == EntityLikesThemeVariant.Normal) MaterialTheme.colorScheme.onSurface else MaterialTheme.colorScheme.onSecondary
        val icon =
            if (userLikesEntity.value) Icons.Filled.Favorite else Icons.Outlined.FavoriteBorder

        IconButton(
            onClick = { handleLike() }
        ) {
            Icon(
                icon,
                contentDescription = "Like Daily Fire Icon",
                tint = tint,
                modifier = Modifier.size(20.dp)
            )
        }

        Text(
            likesCount.value.toString(),
            color = textColor,
            style = typography(TextVariant.Caption)
        )
    }
}

enum class EntityLikesThemeVariant {
    White,
    Normal
}
