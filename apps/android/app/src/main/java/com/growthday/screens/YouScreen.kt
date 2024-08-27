package com.growthday.screens

import LocalYouScreenNavController
import MenuItemData
import YouStackScreens
import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.compose.rememberNavController
import com.growthday.BuildConfig
import com.growthday.LocalAuthSession
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.navigation.LocalAuthNavController
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.EnvOptions
import com.growthday.utils.Identifiers
import com.growthday.views.Avatar
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.views.modifiers.ButtonType

@Composable
fun YouScreen() {
    val appVersion = BuildConfig.VERSION_NAME
    val name = "John Doe"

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
            Avatar(name = name, size = 71.dp)
            Text(
                text = name,
                fontSize = 20.sp,
                fontWeight = FontWeight.Medium,
                modifier = Modifier.padding(vertical = 4.dp),
            )
        }

        MenuSection(items = YouStackScreens.TopSection.getItems())

        Text(
            text = "ACCOUNT",
            fontSize = 10.sp,
            modifier = Modifier
                .padding(horizontal = 20.dp, vertical = 8.dp)
        )
        MenuSection(items = YouStackScreens.AccountSection.getItems())

        Text(
            text = "DEVELOPERS",
            fontSize = 10.sp,
            modifier = Modifier
                .padding(horizontal = 20.dp, vertical = 8.dp)
        )

        EnvironmentPicker()

        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 20.dp)
        ) {
            Text(
                text = "Growthday version $appVersion",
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
            EnvOptions.values().forEach { env ->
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
