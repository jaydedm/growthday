import android.annotation.SuppressLint
import android.content.Context
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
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
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.growthday.growthday.BuildConfig
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.R
import com.growthday.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.growthday.navigation.LocalAuthNavController
import com.growthday.growthday.navigation.Screen
import com.growthday.growthday.screens.BillingScreen
import com.growthday.growthday.screens.CheckListScreen
import com.growthday.growthday.screens.FeedbackScreen
import com.growthday.growthday.screens.GiftScreen
import com.growthday.growthday.screens.NotesScreen
import com.growthday.growthday.screens.ProfileScreen
import com.growthday.growthday.screens.ReferralScreen
import com.growthday.growthday.screens.SettingsScreen
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.Click
import com.growthday.growthday.services.analytics.ElementType
import com.growthday.growthday.styles.Neutral100
import com.growthday.growthday.styles.TextVariant
import com.growthday.growthday.styles.typography
import com.growthday.growthday.utils.EnvOptions
import com.growthday.growthday.utils.Identifiers
import com.growthday.growthday.views.Avatar
import com.growthday.growthday.views.modifiers.Button
import com.growthday.growthday.views.modifiers.ButtonModifiers.buttonDefault
import com.growthday.growthday.views.modifiers.ButtonType
import com.growthday.growthday.views.player.MediaPlayerUIState
import kotlinx.coroutines.launch

@SuppressLint("UnusedMaterial3ScaffoldPaddingParameter")
@Composable
fun YouStack() {
    val authNavController = LocalAuthNavController.current
    val youNavController = rememberNavController()
    val appVersion = BuildConfig.VERSION_NAME
    val name = "John Doe"

    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    val authSession = LocalAuthSession.current
    val playerModel = rememberPlayerViewModel()

    val menuItems = listOf(
        MenuItemData(
            title = stringResource(R.string.my_profile),
            icon = R.drawable.my_profile,
            route = "detail_screen/MyProfile",
            screen = { ProfileScreen() },
            testTag = Identifiers.Screens.You.myProfileButton
        ),
        MenuItemData(
            title = stringResource(R.string.notes),
            icon = R.drawable.notes,
            route = "detail_screen/Notes",
            screen = { NotesScreen() },
            showTopBar = false,
            testTag = Identifiers.Screens.You.notesButton
        ),
        MenuItemData(
            title = stringResource(R.string.checklists),
            icon = R.drawable.checklist,
            route = "detail_screen/Checklists",
            screen = { CheckListScreen() },
            testTag = Identifiers.Screens.You.checklistsButton
        ),
        MenuItemData(
            title = stringResource(R.string.life_scores_label),
            icon = R.drawable.lifescore,
            route = Screen.LifeScores.route,
            screen = {},
            testTag = Identifiers.Screens.You.lifeScoresButton,
            onClick = {
                authNavController.navigate(Screen.LifeScores.route)
            }
        ),
        MenuItemData(
            title = stringResource(R.string.give_a_gift),
            icon = R.drawable.give_gift,
            route = "detail_screen/GiveAGift",
            screen = { GiftScreen() },
            testTag = Identifiers.Screens.You.giveAGiftButton
        ),
        MenuItemData(
            title = stringResource(R.string.referral_program),
            icon = R.drawable.referral_program,
            route = "detail_screen/ReferralProgram",
            screen = { ReferralScreen() },
            testTag = Identifiers.Screens.You.referralButton
        )
    )

    val accountMenuItems = listOf(
        MenuItemData(
            title = stringResource(R.string.billing_membership),
            icon = R.drawable.billing_membership,
            route = "detail_screen/BillingAndMembership",
            screen = { BillingScreen() },
            testTag = Identifiers.Screens.You.billingButton
        ),
        MenuItemData(
            title = stringResource(R.string.settings),
            icon = R.drawable.settings,
            route = "detail_screen/Settings",
            screen = { SettingsScreen() },
            testTag = Identifiers.Screens.You.settingsButton
        ),
        MenuItemData(
            title = stringResource(R.string.feedback),
            icon = R.drawable.feedback,
            route = "detail_screen/Feedback",
            screen = { FeedbackScreen() },
            testTag = Identifiers.Screens.You.feedbackButton
        ),
        MenuItemData(
            title = stringResource(R.string.log_out),
            icon = R.drawable.logout,
            route = "detail_screen/LogOut",
            screen = {},
            testTag = Identifiers.Screens.You.signOutButton,
            onClick = {
                scope.launch {
                    MediaPlayerUIState.reset()
                    playerModel.stop()
                    AnalyticsService.track(
                        Click(
                            elementId = Identifiers.Screens.You.signOutButton,
                            type = ElementType.BUTTON,
                            name = context.getString(R.string.sign_out)
                        )
                    )
                    AnalyticsService.reset()
                    authSession.signOut()
                }
            }
        )
    )

    val currentRoute = youNavController.currentDestination?.route
    val title = (menuItems + accountMenuItems).find { it.route == currentRoute }?.title ?: ""
    val backStackEntry by youNavController.currentBackStackEntryAsState()
    val canPop = backStackEntry != null && youNavController.previousBackStackEntry != null
    val showTopBar = menuItems.find { it.route == currentRoute }?.showTopBar ?: true

    CompositionLocalProvider(LocalYouScreenNavController provides youNavController) {
        Scaffold(
            topBar = {
                ToolBar(
                    isVisible = canPop && showTopBar,
                    title = title,
                    onBackClick = { youNavController.popBackStack() }
                )
            },
        ) {
            NavHost(
                navController = youNavController,
                startDestination = "you_screen",
            ) {
                composable("you_screen") {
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

                        MenuSection(items = menuItems)

                        Text(
                            text = "ACCOUNT",
                            fontSize = 10.sp,
                            modifier = Modifier
                                .padding(horizontal = 20.dp, vertical = 8.dp)
                        )
                        MenuSection(items = accountMenuItems)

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

                (menuItems + accountMenuItems).forEach { item ->
                    composable(
                        route = item.route,
                        enterTransition = { ->
                            slideInHorizontally(initialOffsetX = { it })
                        },
                        exitTransition = {
                            slideOutHorizontally(targetOffsetX = { it })
                        }
                    ) {
                        item.screen()
                    }
                }
            }
        }
    }
}

@Composable
fun ToolBar(
    onBackClick: (() -> Unit)? = null,
    title: String,
    isVisible: Boolean,
    actions: @Composable RowScope.() -> Unit = {},
) {
    AnimatedVisibility(
        visible = isVisible,
        enter = fadeIn(),
        exit = fadeOut(),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier
                .fillMaxWidth()
                .padding(8.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.weight(1f)
            ) {
                if (onBackClick != null) {
                    IconButton(onClick = onBackClick) {
                        Icon(
                            imageVector = Icons.Filled.ArrowBack,
                            contentDescription = stringResource(R.string.back_nav_content_desc)
                        )
                    }
                }
                Text(
                    text = title,
                    style = typography(textVariant = TextVariant.Heading3),
                )
            }
            Row(
                horizontalArrangement = Arrangement.End,
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.weight(1f),
                content = actions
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


data class MenuItemData(
    val testTag: String,
    val title: String,
    val icon: Int,
    val route: String,
    val screen: @Composable () -> Unit,
    val onClick: (() -> Unit)? = null,
    val showTopBar: Boolean? = true
)

val LocalYouScreenNavController = compositionLocalOf<NavHostController> {
    error("NavController not provided")
}
