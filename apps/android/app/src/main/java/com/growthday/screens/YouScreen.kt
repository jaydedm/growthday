package com.growthday.screens

import LocalYouScreenNavController
import MenuItemData
import YouStackScreens
import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.growthday.BuildConfig
import com.growthday.LocalAuthSession
import com.growthday.R
import com.growthday.models.ImageInput
import com.growthday.models.ProfileSettingsViewModel
import com.growthday.models.state.ProfileSettingsState
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.EnvOptions
import com.growthday.utils.Identifiers
import com.growthday.views.Avatar
import com.growthday.views.ImageViewer
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.views.modifiers.ButtonType

@Composable
fun YouScreen(
    viewModel: ProfileSettingsViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()

    LaunchedEffect(Unit) {
        viewModel.fetchUserProfile()
    }
    when (state) {
        is ProfileSettingsState.Data -> {
            val data = state as ProfileSettingsState.Data
            YouScreenContent(
                avatar = data.avatar,
                username = data.username
            )
        }

        ProfileSettingsState.Initial.Error -> {
            // todo: show error state

        }

        ProfileSettingsState.Initial.Loading -> {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
            }
        }
    }
}

@Composable
private fun YouScreenContent(avatar: String?, username: String?) {
    val authSession = LocalAuthSession.current
    val userGroups by authSession.groups.observeAsState()
    val appVersion = BuildConfig.VERSION_NAME
    val name = username ?: "John Doe"

    Column(
        modifier = Modifier
            .background(MaterialTheme.colorScheme.surfaceContainerLow)
            .fillMaxSize()
            .testTag(Identifiers.Screens.You.title)
            .verticalScroll(rememberScrollState())
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 12.dp)
        ) {
            AvatarComponent(
                name = name,
                avatar = avatar
            )
            Text(
                text = name,
                fontSize = 20.sp,
                fontWeight = FontWeight.Medium,
                modifier = Modifier.padding(vertical = 4.dp),
            )
        }

        MenuSection(items = YouStackScreens.TopSection.getItems())

        Text(
            text = stringResource(R.string.account),
            fontSize = 10.sp,
            modifier = Modifier
                .padding(horizontal = 20.dp, vertical = 8.dp)
        )
        MenuSection(items = YouStackScreens.AccountSection.getItems())

        Text(
            text = stringResource(R.string.developers),
            fontSize = 10.sp,
            modifier = Modifier
                .padding(horizontal = 20.dp, vertical = 8.dp)
        )

        userGroups?.let {
            if (it.contains(stringResource(R.string.dev))) {
                MenuSection(items = YouStackScreens.DeveloperSection.getItems())
                Spacer(modifier = Modifier.padding(vertical = 6.dp))
            }
        }

        EnvironmentPicker()

        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 20.dp)
        ) {
            Text(
                text = "Growthday version $appVersion.${BuildConfig.VERSION_CODE}",
                fontSize = 12.sp,
                color = Color.Gray
            )
        }
    }
}

@Composable
fun MenuSection(title: String? = null, items: List<MenuItemData>) {
    if (title != null) {
        Text(
            text = title,
            fontSize = 10.sp,
            modifier = Modifier
                .padding(horizontal = 20.dp, vertical = 8.dp)
        )
    }
    Column(
        modifier = Modifier
            .background(MaterialTheme.colorScheme.background)
    ) {
        items.forEach { item ->
            MenuItem(item)
        }
    }
}

@Composable
fun MenuItem(item: MenuItemData) {
    val navController = LocalYouScreenNavController.current
    Column {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .testTag(item.testTag)
                .fillMaxWidth()
                .clickable {
                    item.onClick?.invoke() ?: navController.navigate(item.route)
                }
                .padding(horizontal = 20.dp, vertical = 12.dp)
        ) {
            Icon(
                painter = painterResource(id = item.icon),
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onBackground,
                modifier = Modifier.size(24.dp),
            )
            Spacer(modifier = Modifier.width(16.dp))
            Text(
                text = item.title,
                fontSize = 14.sp,
                fontWeight = FontWeight.Medium
            )
        }
        HorizontalDivider(
            modifier = Modifier
                .height(0.1.dp)
                .fillMaxWidth(),
            color = MaterialTheme.colorScheme.surfaceContainerLow
        )
    }
}

@Composable
fun EnvironmentPicker() {
    val context = LocalContext.current
    val sharedPreferences = context.getSharedPreferences("user_settings", Context.MODE_PRIVATE)
    val editor = sharedPreferences.edit()

    val initialEnvironment = EnvOptions.fromRawValue(
        sharedPreferences.getString(
            "amplifyEnvironment",
            EnvOptions.DEV.rawValue
        ) ?: EnvOptions.DEV.rawValue
    )
    var selectedEnvironment by remember { mutableStateOf(initialEnvironment) }

    Column {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 4.dp)
        ) {
            EnvOptions.entries.forEach { env ->
                val isSelected = env == selectedEnvironment
                Button(
                    modifier = Modifier
                        .buttonDefault()
                        .weight(1f),
                    type = if (isSelected) ButtonType.Primary else ButtonType.Secondary,
                    onClick = {
                        selectedEnvironment = env
                        editor
                            .putString("amplifyEnvironment", env.rawValue)
                            .apply()
                    })
                {
                    Text(
                        text = env.displayName,
                        style = typography(TextVariant.ButtonSmall)
                    )
                }
            }
        }
    }
}

@Composable
private fun AvatarComponent(avatar: String?, name: String) {
    val size = 71
    val imageSize = size.dp
    if (!avatar.isNullOrEmpty()) {
        ImageViewer(
            imageInput = ImageInput(
                height = size,
                width = size,
                url = avatar
            ),
            height = imageSize,
            width = imageSize,
            enableFullScreen = false,
            cornerRadius = 100.dp
        )
    } else {
        Avatar(name = name, size = imageSize)
    }
}
