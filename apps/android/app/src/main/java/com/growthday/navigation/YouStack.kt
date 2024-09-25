import android.annotation.SuppressLint
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.growthday.LocalAuthSession
import com.growthday.R
import com.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.screens.BillingScreen
import com.growthday.screens.CheckListScreen
import com.growthday.screens.DeveloperOptionsScreen
import com.growthday.screens.FeedbackScreen
import com.growthday.screens.GiftScreen
import com.growthday.screens.NotesScreen
import com.growthday.screens.ReferralScreen
import com.growthday.screens.YouScreen
import com.growthday.screens.settings.ChangeEmailScreen
import com.growthday.screens.settings.ChangeNameScreen
import com.growthday.screens.settings.ChangePasswordScreen
import com.growthday.screens.settings.ChangePhoneScreen
import com.growthday.screens.settings.ChangeTimezoneScreen
import com.growthday.screens.settings.ChangeZipCodeScreen
import com.growthday.screens.settings.PrivacyEditNameScreen
import com.growthday.screens.settings.PrivacyProtectScreen
import com.growthday.screens.settings.PrivacyScreen
import com.growthday.screens.settings.SettingsScreen
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Identifiers
import com.growthday.views.PaywallView
import com.growthday.views.player.MediaPlayerUIState
import com.revenuecat.purchases.CustomerInfo
import com.revenuecat.purchases.models.StoreTransaction
import com.revenuecat.purchases.ui.revenuecatui.Paywall
import com.revenuecat.purchases.ui.revenuecatui.PaywallListener
import com.revenuecat.purchases.ui.revenuecatui.PaywallOptions
import kotlinx.coroutines.launch

@SuppressLint("UnusedMaterial3ScaffoldPaddingParameter")
@Composable
fun YouStack() {
    val youNavController = rememberNavController()
    val youStackScreens = YouStackScreens.All.getItems()
    val currentRoute = youNavController.currentDestination?.route
    val title = youStackScreens.find { it.route == currentRoute }?.title ?: ""
    val backStackEntry by youNavController.currentBackStackEntryAsState()
    val canPop = backStackEntry != null && youNavController.previousBackStackEntry != null
    val showTopBar = youStackScreens.find { it.route == currentRoute }?.showTopBar ?: true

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
                    YouScreen()
                }

                composable(route = "paywall") {
                    PaywallView(dismissRequest = { youNavController.popBackStack() })
                }

                youStackScreens.forEach { item ->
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
    actions: @Composable () -> Unit? = {}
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
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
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
                verticalAlignment = Alignment.CenterVertically
            ) {
                actions()
            }
        }
    }
}


sealed class YouStackScreens() {
    @Composable
    abstract fun getItems(): List<MenuItemData>

    data object All : YouStackScreens() {
        @Composable
        override fun getItems(): List<MenuItemData> =
            TopSection.getItems() +
                AccountSection.getItems() +
                SettingsSection.getItems() +
                PrivacySection.getItems() +
                DeveloperSection.getItems()
    }

    data object TopSection : YouStackScreens() {
        @Composable
        override fun getItems(): List<MenuItemData> {
            val authNavController = LocalAuthNavController.current

            return listOf(
                MenuItemData(
                    title = stringResource(R.string.my_profile),
                    icon = R.drawable.my_profile,
                    route = Screen.MyProfile.route,
                    screen = { },
                    showTopBar = false,
                    testTag = Identifiers.Screens.You.myProfileButton,
                    onClick = {
                        authNavController.navigate(Screen.MyProfile.route)
                    }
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
                    showTopBar = false,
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
        }
    }

    data object AccountSection : YouStackScreens() {
        @Composable
        override fun getItems(): List<MenuItemData> {
            val scope = rememberCoroutineScope()
            val playerModel = rememberPlayerViewModel()
            val authSession = LocalAuthSession.current

            return listOf(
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
                    title = stringResource(R.string.privacy),
                    icon = R.drawable.feedback,
                    route = "detail_screen/Privacy",
                    screen = { PrivacyScreen() },
                    testTag = Identifiers.Screens.You.privacyButton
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
                                    name = "Sign Out"
                                )
                            )
                            AnalyticsService.reset()
                            authSession.signOut()
                        }
                    }
                )
            )
        }
    }

    data object PrivacySection : YouStackScreens() {
        @Composable
        override fun getItems(): List<MenuItemData> {
            return listOf(
                MenuItemData(
                    title = stringResource(R.string.privacy_how_we_protect),
                    icon = R.drawable.settings,
                    route = "privacy/protect-privacy",
                    screen = { PrivacyProtectScreen() },
                    testTag = Identifiers.Screens.You.protectPrivacyButton
                ),
                MenuItemData(
                    title = stringResource(R.string.privacy),
                    icon = R.drawable.settings,
                    route = "privacy/edit-name/{initialName}",
                    screen = { PrivacyEditNameScreen() },
                    testTag = Identifiers.Screens.You.protectPrivacyButton,
                    showTopBar = false,
                )
            )
        }
    }

    data object SettingsSection : YouStackScreens() {
        @Composable
        override fun getItems(): List<MenuItemData> = listOf(
            MenuItemData(
                title = stringResource(R.string.name_label),
                icon = R.drawable.settings,
                route = "account_info/name",
                screen = { ChangeNameScreen() },
                testTag = Identifiers.Screens.You.feedbackButton,
                showTopBar = false
            ),
            MenuItemData(
                title = stringResource(R.string.name_phone),
                icon = R.drawable.settings,
                route = "account_info/phone",
                screen = { ChangePhoneScreen() },
                testTag = Identifiers.Screens.You.feedbackButton,
                showTopBar = false
            ),
            MenuItemData(
                title = stringResource(R.string.settings_email_title),
                icon = R.drawable.settings,
                route = "account_info/email",
                screen = { ChangeEmailScreen() },
                testTag = Identifiers.Screens.You.feedbackButton,
                showTopBar = false
            ),
            MenuItemData(
                title = stringResource(R.string.settings_zip_code_title),
                icon = R.drawable.settings,
                route = "account_info/zip_code",
                screen = { ChangeZipCodeScreen() },
                testTag = Identifiers.Screens.You.feedbackButton,
                showTopBar = false
            ),
            MenuItemData(
                title = stringResource(R.string.settings_time_zone_title),
                icon = R.drawable.settings,
                route = "account_info/timezone",
                screen = { ChangeTimezoneScreen() },
                testTag = Identifiers.Screens.You.feedbackButton,
                showTopBar = false
            ),
            MenuItemData(
                title = stringResource(R.string.settings_password_content),
                icon = R.drawable.settings,
                route = "account_info/change_password",
                screen = { ChangePasswordScreen() },
                testTag = Identifiers.Screens.You.feedbackButton,
                showTopBar = false
            )
        )
    }

    data object DeveloperSection : YouStackScreens() {
        @Composable
        override fun getItems(): List<MenuItemData> {
            return listOf(
                MenuItemData(
                    title = stringResource(R.string.developer_options),
                    icon = R.drawable.settings,
                    route = Screen.DeveloperOptions.route,
                    testTag = Identifiers.Screens.You.developerOptionsButton,
                    screen = { DeveloperOptionsScreen() },
                    showTopBar = false
                )
            )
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
