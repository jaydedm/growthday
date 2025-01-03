package com.growthday.views.community

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.amplifyframework.datastore.generated.model.CommentParentType
import com.growthday.R
import com.growthday.enums.Entitlement
import com.growthday.services.RevenueCatService
import com.growthday.services.analytics.AnalyticsService
import com.growthday.utils.HideMiniPlayer
import com.growthday.views.comments.ChpcCommentListView
import com.growthday.views.comments.CommentListView
import com.growthday.views.comments.UltraCommentListView

private const val ULTRA_CHAT_ID = "ultra-community-chat"
private const val GENERAL_CHAT_ID = "general-community-chat"
private const val CHPC_CHAT_ID = "chpc-community-chat"

@Composable
fun CommunityChatTabScreen(onBottomBarVisibilityChange: (Boolean) -> Unit) {
    var selectedTab by remember { mutableStateOf(CommunityChatTabs.GENERAL) }
    var isChpcChatLocked by remember { mutableStateOf(true) }
    var isUltraChatLocked by remember { mutableStateOf(true) }

    HideMiniPlayer()

    LaunchedEffect(Unit) {
        isChpcChatLocked = !RevenueCatService.hasValidEntitlement(listOf(Entitlement.CHPC_ACTIVE))
        isUltraChatLocked = !RevenueCatService.hasValidEntitlement(listOf(Entitlement.ULTRA))
        AnalyticsService.screen("Community Chat")
    }

    DisposableEffect(Unit) {
        onBottomBarVisibilityChange(false)
        onDispose {
            onBottomBarVisibilityChange(true)
        }
    }

    Column(modifier = Modifier.fillMaxSize()) {
        Box(
            modifier = Modifier
                .background(MaterialTheme.colorScheme.onPrimary)
                .padding(12.dp)
        ) {
            TabRow(
                selectedTabIndex = selectedTab.ordinal,
                containerColor = Color.Transparent,
                contentColor = Color.Transparent,
                indicator = {},
                divider = {},
                modifier = Modifier.height(46.dp)
            ) {
                CommunityChatTabs.entries.forEach { tab ->
                    CommunityTab(
                        text = tab.text,
                        isSelected = selectedTab == tab,
                        onClick = { selectedTab = tab }
                    )
                }
            }
        }

        when (selectedTab) {
            CommunityChatTabs.GENERAL -> CommentScreen()
            CommunityChatTabs.CHPC -> if (isChpcChatLocked) {
                LockedChatView(
                    message = stringResource(R.string.community_chpc_locked_message),
                    url = "https://www.growthday.com/chpc"
                )
            } else {
                ChpcCommentScreen()
            }

            CommunityChatTabs.ULTRA -> if (isUltraChatLocked) {
                LockedChatView(
                    message = stringResource(R.string.community_ultra_locked_message),
                    url = "https://www.growthday.com/ultra"
                )
            } else {
                UltraCommentScreen()
            }
        }
    }
}

@Composable
private fun ChpcCommentScreen() {
    Row(
        Modifier
            .fillMaxSize()
            .imePadding(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center
    ) {
        ChpcCommentListView(
            parentId = CHPC_CHAT_ID,
            threadId = CHPC_CHAT_ID,
            showImagePicker = false,
            commentParentType = CommentParentType.COMMUNITY_CHAT,
            navigateToPublicProfile = {},
            modifier = Modifier
                .fillMaxSize()
                .offset(y = (8).dp)
        )
    }
}

@Composable
private fun UltraCommentScreen() {
    Row(
        Modifier
            .fillMaxSize()
            .imePadding(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center
    ) {
        UltraCommentListView(
            parentId = ULTRA_CHAT_ID,
            threadId = ULTRA_CHAT_ID,
            showImagePicker = false,
            commentParentType = CommentParentType.COMMUNITY_CHAT,
            navigateToPublicProfile = {},
            modifier = Modifier
                .fillMaxSize()
                .offset(y = (8).dp)
        )
    }
}

@Composable
private fun CommentScreen() {
    Row(
        Modifier
            .fillMaxSize()
            .imePadding(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center
    ) {
        CommentListView(
            parentId = GENERAL_CHAT_ID,
            threadId = GENERAL_CHAT_ID,
            requiredEntitlements = Entitlement.baseSubscription,
            showImagePicker = false,
            commentParentType = CommentParentType.COMMUNITY_CHAT,
            navigateToPublicProfile = {},
            modifier = Modifier
                .fillMaxSize()
                .offset(y = (8).dp)
        )
    }
}

@Composable
fun LockedChatView(message: String, url: String) {
    val uriHandler = LocalUriHandler.current
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Icon(
            imageVector = Icons.Default.Lock,
            contentDescription = null,
            modifier = Modifier.size(50.dp)
        )
        Text(
            text = message,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(16.dp)
        )
        Button(onClick = { uriHandler.openUri(url) }) {
            Text(stringResource(R.string.learn_more))
        }
    }
}

enum class CommunityChatTabs(val text: String) {
    GENERAL("General"),
    CHPC("CHPC"),
    ULTRA("Ultra")
}
