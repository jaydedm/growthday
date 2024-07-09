import android.annotation.SuppressLint
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.growthday.growthday.BuildConfig
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.R
import com.growthday.growthday.models.mediaPlayer.rememberPlayerViewModel
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.Click
import com.growthday.growthday.services.analytics.ElementType
import com.growthday.growthday.styles.Neutral100
import com.growthday.growthday.utils.Identifiers
import com.growthday.growthday.views.Avatar
import com.growthday.growthday.views.player.MediaPlayerUIState
import kotlinx.coroutines.launch

@Composable
fun YouScreen() {
    val navController = rememberNavController()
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
            screen = { DetailScreen("My Profile") }
        ),
        MenuItemData(
            title = stringResource(R.string.notes),
            icon = R.drawable.notes,
            route = "detail_screen/Notes",
            screen = { DetailScreen("Notes") }
        ),
        MenuItemData(
            title = stringResource(R.string.checklists),
            icon = R.drawable.checklist,
            route = "detail_screen/Checklists",
            screen = { DetailScreen("Checklists") }
        ),
        MenuItemData(
            title = stringResource(R.string.life_scores),
            icon = R.drawable.lifescore,
            route = "detail_screen/LifeScores",
            screen = { DetailScreen("Life Scores") }
        ),
        MenuItemData(
            title = stringResource(R.string.give_a_gift),
            icon = R.drawable.give_gift,
            route = "detail_screen/GiveAGift",
            screen = { DetailScreen("Give a Gift") }
        ),
        MenuItemData(
            title = stringResource(R.string.referral_program),
            icon = R.drawable.referral_program,
            route = "detail_screen/ReferralProgram",
            screen = { DetailScreen("Referral Program") }
        )
    )

    val accountMenuItems = listOf(
        MenuItemData(
            title = stringResource(R.string.billing_membership),
            icon = R.drawable.billing_membership,
            route = "detail_screen/BillingAndMembership",
            screen = { DetailScreen("Billing & Membership") }
        ),
        MenuItemData(
            title = stringResource(R.string.settings),
            icon = R.drawable.settings,
            route = "detail_screen/Settings",
            screen = { DetailScreen("Settings") }
        ),
        MenuItemData(
            title = stringResource(R.string.feedback),
            icon = R.drawable.feedback,
            route = "detail_screen/Feedback",
            screen = { DetailScreen("Feedback") }
        ),
        MenuItemData(
            title = stringResource(R.string.log_out),
            icon = R.drawable.logout,
            route = "detail_screen/LogOut",
            screen = { DetailScreen("Log out") },
            onClick = {
                scope.launch {
                    MediaPlayerUIState.reset()
                    playerModel.stop()
                    AnalyticsService.track(
                        Click(
                            elementId = Identifiers.Screens.Menu.signOutButton,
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

    CompositionLocalProvider(LocalYouScreenNavController provides navController) {
        NavHost(navController = navController, startDestination = "you_screen") {
            composable("you_screen") {
                Column(
                    modifier = Modifier
                        .background(Neutral100)
                        .fillMaxSize()
                        .verticalScroll(rememberScrollState())
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 20.dp)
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
                composable(item.route) {
                    item.screen()
                }
            }
        }
    }
}


@SuppressLint("UnusedMaterial3ScaffoldPaddingParameter")
@Composable
fun DetailScreen(title: String) {
    Scaffold(
        content = {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(16.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(text = title, fontSize = 24.sp, fontWeight = FontWeight.Bold)
            }
        }
    )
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
            .background(Color.White)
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
                .fillMaxWidth()
                .clickable {
                    item.onClick?.invoke() ?: navController.navigate(item.route)
                }
                .padding(horizontal = 20.dp, vertical = 12.dp)
        ) {
            Image(
                painter = painterResource(id = item.icon),
                contentDescription = null,
                modifier = Modifier.size(24.dp)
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
            color = Color.LightGray
        )
    }
}

data class MenuItemData(
    val title: String,
    val icon: Int,
    val route: String,
    val screen: @Composable () -> Unit,
    val onClick: (() -> Unit)? = null
)

val LocalYouScreenNavController = compositionLocalOf<NavHostController> {
    error("NavController not provided")
}

