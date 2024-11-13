package com.growthday.navigation

import androidx.annotation.StringRes
import androidx.navigation.NamedNavArgument
import androidx.navigation.NavDeepLink
import androidx.navigation.NavType
import androidx.navigation.navArgument
import androidx.navigation.navDeepLink
import com.growthday.R
import org.jetbrains.annotations.NonNls

const val ROOT_URL = "https://app.growthday.com"

sealed class Screen(
    @NonNls val route: String,
    @StringRes val labelResId: Int,
    val navArgs: List<NamedNavArgument> = emptyList(),
    val deepLinks: List<NavDeepLink> = emptyList(),
) {
    fun createRoute(args: Map<String, Any?> = emptyMap()): String {
        // If no args provided or no navArgs defined, return base route
        if (args.isEmpty() || navArgs.isEmpty()) {
            return route
        }

        // Filter out null values and create query parameters
        val queryParams = args.entries
            .filter { (key, value) ->
                value != null && navArgs.any { it.name == key }
            }
            .joinToString("&") { (key, value) ->
                "$key=$value"
            }

        return if (queryParams.isEmpty()) route else "$route?$queryParams"
    }

    val routeTemplate: String
        get() {
            val argPatterns = navArgs.joinToString("&") {
                "${it.name}={${it.name}}"
            }
            return if (argPatterns.isEmpty()) route else "$route?$argPatterns"
        }

    data object Welcome : Screen(
        "Welcome Screen",
        R.string.welcome
    )

    data object SignIn : Screen(
        "Sign In",
        R.string.sign_in,
    )

    data object SignUp : Screen(
        "Sign Up",
        R.string.sign_up,
    )

    data object ForgotPassword : Screen(
        "Forgot Password",
        R.string.forgot_password_screen
    )

    data object PasswordChangeComplete : Screen(
        "Password Change Complete",
        R.string.password_change_complete
    )

    data object ResetPassword : Screen(
        "Reset Password",
        R.string.reset_password
    )

    data object Dashboard : Screen(
        "Dashboard",
        R.string.home_label,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = ROOT_URL
            },

            navDeepLink {
                uriPattern = "$ROOT_URL/{autoplay}"
            }
        ),
        navArgs = listOf(
            navArgument("autoplay") {
                type = NavType.StringType
                nullable = true
            },
        )
    )

    data object Journal : Screen(
        "Journal",
        R.string.journal_label,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URL/journal"
            },
            navDeepLink { // TODO: Refactor nav, should go directly to journal create screen
                uriPattern = "$ROOT_URL/journal/add"
            }
        )
    )

    data object JournalList : Screen(
        "journal_list",
        R.string.journal
    )

    data object JournalCreate : Screen(
        "journal_create",
        R.string.journal,
        navArgs = listOf(
            navArgument("growthLoopStepId") {
                type = NavType.StringType
                nullable = true
            },
            navArgument("isPromptSelected") {
                type = NavType.BoolType
                defaultValue = true
            },
            navArgument("imageUrl") {
                type = NavType.StringType
                nullable = true
            }
        )
    )

    data object JournalUpdate : Screen(
        "journal_update",
        R.string.journal,
        navArgs = listOf(
            navArgument("journalId") { type = NavType.StringType },
            navArgument("imageUrl") {
                type = NavType.StringType
                nullable = true
            },
            navArgument("growthLoopStepId") {
                type = NavType.StringType
                nullable = true
            }
        )
    )

    data object JournalDetail : Screen(
        "journal_detail",
        R.string.journal,
        navArgs = listOf(navArgument("journalId") { type = NavType.StringType })
    )

    data object Plan : Screen(
        "Plan",
        R.string.plans_label,
    )

    data object LifeScores : Screen(
        "Life Scores",
        R.string.life_scores_label,
        deepLinks = listOf(
            navDeepLink {
                uriPattern =
                    "$ROOT_URL/life-scores"
            },
            navDeepLink {
                uriPattern =
                    "$ROOT_URL/life-scores/{assessments}/{frequency}"
            },
            navDeepLink {
                uriPattern =
                    "$ROOT_URL/life-scores/{assessments}/{history}/{frequency}"
            },
        ),
        navArgs = listOf(
            navArgument("assessments") {
                type = NavType.StringType
                nullable = true
            },
            navArgument("history") {
                type = NavType.StringType
                nullable = true
            },
            navArgument("frequency") {
                type = NavType.StringType
                nullable = true
            }
        )
    )

    data object Learn : Screen(
        "Learn",
        R.string.learn_label,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URL/learn"
            },
            navDeepLink {
                uriPattern = "$ROOT_URL/learn/{entityType}/{entityId}"
            },
            navDeepLink {
                uriPattern =
                    "$ROOT_URL/learn/{entityType}/{entityId}/{childEntityId}"
            }
        ),
        navArgs = listOf(
            navArgument("entityId") {
                type = NavType.StringType
                nullable = true
            },
            navArgument("childEntityId") {
                type = NavType.StringType
                nullable = true
            },
            navArgument("entityType") {
                type = NavType.StringType
                nullable = true
            }
        )
    )

    data object Checklist : Screen(
        "Checklist",
        R.string.checklist,
        navArgs = listOf(
            navArgument("growthLoopStepId") {
                type = NavType.StringType
                nullable = true
            }
        )
    )

    data object Community : Screen(
        "Community",
        R.string.community_label,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URL/community"
            }
        )
    )

    data object Search : Screen(
        "Search",
        R.string.search_label
    )

    data object BrendonAIWebView : Screen(
        "BrendonAI WebView",
        R.string.brendonai_webview,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URL/ai/{id}"
            }
        ),
        navArgs = listOf(
            navArgument("id") {
                type = NavType.StringType
                defaultValue = "brendon"
            }
        )
    )

    data object Notifications : Screen(
        "Notifications",
        R.string.notifications_label
    )

    data object You : Screen(
        "You",
        R.string.you_label
    )

    data object ViewAll : Screen(
        "View All",
        R.string.view_all,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URL/learn/{entityType}"
            }
        ),
        navArgs = listOf(navArgument("entityType") { type = NavType.StringType })
    )

    data object ViewAllChallenges : Screen(
        "View All Challenges",
        R.string.view_all_challenges,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URL/learn/challenges"
            },
        ),
    )

    data object ViewAllEvents : Screen(
        "View All Events",
        R.string.view_all_events,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URL/learn/events"
            },
        ),
    )

    data object MyProfile : Screen(
        "My Profile",
        R.string.my_profile_label,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URL/profile"
            }
        )
    )

    data object ReferralProgram : Screen(
        "Referral Program",
        R.string.referral_program,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URL/settings/referral"
            }
        )
    )

    data object PublicProfile : Screen(
        "Public Profile",
        R.string.public_profile_label,
    )

    data object Challenge : Screen(
        "Challenge",
        R.string.challenge_label,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URL/challenges/view/{challengeId}"
            }
        ),
        navArgs = listOf(navArgument("challengeId") { type = NavType.StringType })
    )

    data object DeveloperOptions : Screen(
        route = "Developer Options",
        labelResId = R.string.developer_options
    )

    data object MeetupDetails : Screen(
        "Meetup Details",
        R.string.meetup_detail_label
    )

    data object DailyCall : Screen(
        "Daily Call",
        R.string.meetup_call
    )

    data object DailyCameraPreview : Screen(
        "Daily Camera Preview",
        R.string.daily_camera_preview
    )

    data object EventDetails : Screen(
        "Event Details",
        R.string.event_detail_label
    )
}
