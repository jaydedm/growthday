package com.growthday.navigation

import androidx.annotation.StringRes
import androidx.navigation.NamedNavArgument
import androidx.navigation.NavDeepLink
import androidx.navigation.NavType
import androidx.navigation.navArgument
import androidx.navigation.navDeepLink
import com.growthday.R
import org.jetbrains.annotations.NonNls

//const val ROOT_URL = "https://app.growthday.com"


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
        "/sign-in",
        R.string.sign_in,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI${DeepLinks.Unauthenticated.SIGN_IN.value}"
            }
        )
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
        "/{card}",
        R.string.home_label,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/{card}"
            },
        ),
        navArgs = listOf(
            navArgument("card") {
                type = NavType.StringType
                nullable = true
                defaultValue = null
            }
        )
    )

    data object LifescoreAssessment : Screen(
        "/you/life-scores/assessments/{frequency}",
        R.string.lifescores_label,
        deepLinks = listOf(
            navDeepLink {
                uriPattern =
                    "$ROOT_URI${DeepLinks.Authenticated.LIFE_SCORE_ASSESSMENT.value}"
            }
        ),
        navArgs = listOf(
            navArgument("frequency") {
                type = NavType.StringType
                defaultValue = "daily"
            }
        )
    )

    data object LifeScoreStack : Screen(
        "you/life-scores",
        R.string.life_scores_label,
    )

    data object Journal : Screen(
        "Journal",
        R.string.journal_label,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/journal"
            },
            navDeepLink { // TODO: Refactor nav, should go directly to journal create screen
                uriPattern = "$ROOT_URI/journal/add"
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
            navArgument("isPromptSelected") {
                type = NavType.BoolType
                defaultValue = true
            },
            navArgument("isEveningReview") {
                type = NavType.BoolType
                defaultValue = false
            }
        )
    )

    data object JournalUpdate : Screen(
        "journal_update",
        R.string.journal,
        navArgs = listOf(
            navArgument("journalId") { type = NavType.StringType },
        )
    )

    data object JournalDetail : Screen(
        "journal_detail",
        R.string.journal,
        navArgs = listOf(navArgument("journalId") { type = NavType.StringType })
    )

    data object Leaderboards : Screen(
        "Leaderboards",
        R.string.leaderboards,
    )

    data object LifeScores : Screen(
        "/you/life-scores/summary",
        R.string.life_scores_label,
    )

    data object Learn : Screen(
        "/learn/{entityType}/{entityId}/{childEntityId}",
        R.string.learn_label,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/learn"
            },
            navDeepLink {
                uriPattern = "$ROOT_URI/learn/{entityType}/{entityId}"
            },
            navDeepLink {
                uriPattern =
                    "$ROOT_URI/learn/{entityType}/{entityId}/{childEntityId}"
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
        "/you/checklist",
        R.string.checklist,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI${DeepLinks.Authenticated.CHECKLIST.value}"
            },
        ),
    )

    data object YouStack : Screen(
        "/you",
        R.string.you_label
    )

    data object Community : Screen(
        "/community/{tab}",
        R.string.community_label,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/community"
            },
            navDeepLink {
                uriPattern = "$ROOT_URI/community/{tab}"
            }
        ),
        navArgs = listOf(
            navArgument("tab") {
                type = NavType.StringType
                nullable = true
            }
        )
    )

    data object BrendonAIWebView : Screen(
        "/ai/{id}",
        R.string.brendonai_webview,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/ai/{id}"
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

    data object NoteDetail : Screen(
        "/notes/detail/{noteId}",
        R.string.notes_label,
        navArgs = listOf(
            navArgument("noteId") {
                type = NavType.StringType
            }
        )
    )

    data object NotesScreen : Screen(
        "/notes/view",
        R.string.notes_label,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/notes/view"
            }
        )
    )

    data object NotesStack : Screen(
        "/notes",
        R.string.notes_label
    )

    data object You : Screen(
        "menu",
        R.string.you_label
    )

    data object ViewAll : Screen(
        "/learn/{entityType}",
        R.string.view_all,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/learn/{entityType}"
            }
        ),
        navArgs = listOf(navArgument("entityType") { type = NavType.StringType })
    )

    data object ViewAllChallenges : Screen(
        "/learn/challenges",
        R.string.view_all_challenges,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/learn/challenges"
            },
        ),
    )

    data object ViewAllEvents : Screen(
        "/events",
        R.string.view_all_events,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/learn/events"
            },
        ),
    )

    data object MyProfile : Screen(
        "My Profile",
        R.string.my_profile_label,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/profile"
            }
        )
    )

    data object ReferralProgram : Screen(
        "Referral Program",
        R.string.referral_program,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/settings/referral"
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
                uriPattern = "$ROOT_URI/challenges/view/{challengeId}"
            }
        ),
        navArgs = listOf(navArgument("challengeId") { type = NavType.StringType })
    )

    data object DeveloperOptions : Screen(
        route = "Developer Options",
        labelResId = R.string.developer_options
    )

    data object MeetupDetails : Screen(
        "/community/meetup/{meetupId}",
        R.string.meetup_detail_label,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/community/meetup/{meetupId}"
            }
        ),
        navArgs = listOf(navArgument("meetupId") { type = NavType.StringType })
    )

    data object DeepLinkTester : Screen(
        "Deep Link Tester",
        R.string.deep_link_tester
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
        "/event",
        R.string.event_detail_label,
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/event/{id}"
            }
        ),
        navArgs = listOf(navArgument("id") { type = NavType.StringType })
    )

    data object FeedDetails : Screen(
        "Feed Details",
        R.string.feed_details
    )
}
