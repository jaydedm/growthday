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
    val readableName: String? = null,
    val navArgs: List<NamedNavArgument> = emptyList(),
    val deepLinks: List<NavDeepLink> = emptyList(),
) {

    companion object {
        // Finds a Screen by its route and returns its readableName if it has one
        fun getReadableName(route: String): String? {
            return Screen::class.sealedSubclasses
                .mapNotNull { it.objectInstance }
                // Find the screen with the matching route
                .find { screen ->
                    // Remove query parameters for comparison
                    val routeBase = route.split("?")[0]
                    val screenRouteBase = screen.route.split("?")[0]
                    routeBase == screenRouteBase
                }
                ?.readableName
        }
    }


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
        route = "Welcome Screen",
        labelResId = R.string.welcome,
        readableName = "Welcome Screen"
    )

    data object SignIn : Screen(
        "/sign-in",
        R.string.sign_in,
        readableName = "Sign In",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI${DeepLinks.Unauthenticated.SIGN_IN.value}"
            }
        )
    )

    data object SignUp : Screen(
        "Sign Up",
        R.string.sign_up,
        readableName = "Sign Up",
    )

    data object ForgotPassword : Screen(
        "Forgot Password",
        R.string.forgot_password_screen,
        readableName = "Forgot Password"
    )

    data object PasswordChangeComplete : Screen(
        "Password Change Complete",
        R.string.password_change_complete,
        readableName = "Password Change Complete"
    )

    data object ResetPassword : Screen(
        "Reset Password",
        R.string.reset_password,
        readableName = "Reset Password"
    )

    data object Dashboard : Screen(
        "/{card}",
        R.string.home_label,
        readableName = "Dashboard",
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
        readableName = "Lifescore Assessment",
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
        labelResId = R.string.life_scores_label,
    )

    data object Journal : Screen(
        "/journal",
        R.string.journal_label,
        readableName = "Journal",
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
        R.string.journal,
        readableName = "Journal List"
    )

    data object JournalCreate : Screen(
        "journal_create",
        R.string.journal,
        readableName = "Journal Create",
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
        readableName = "Journal Update",
        navArgs = listOf(
            navArgument("journalId") { type = NavType.StringType },
        )
    )

    data object JournalDetail : Screen(
        "journal_detail",
        R.string.journal,
        readableName = "Journal Detail",
        navArgs = listOf(navArgument("journalId") { type = NavType.StringType })
    )

    data object Leaderboards : Screen(
        "Leaderboards",
        R.string.leaderboards,
        readableName = "Leaderboards",
    )

    data object LifeScores : Screen(
        "/you/life-scores/summary",
        R.string.life_scores_label,
        readableName = "Life Scores",
    )

    data object Learn : Screen(
        "/learn/{entityType}/{entityId}/{childEntityId}",
        R.string.learn_label,
        readableName = "Learn",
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
        readableName = "Checklist",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI${DeepLinks.Authenticated.CHECKLIST.value}"
            },
        ),
    )

    data object YouStack : Screen(
        "/you",
        R.string.you_label,
    )

    data object Community : Screen(
        "/community/{tab}",
        R.string.community_label,
        readableName = "Community",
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
        readableName = "BrendonAI WebView",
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
        R.string.notifications_label,
        readableName = "Notifications",
    )

    data object ChallengeJournalDetails : Screen(
        "/challenge/journal/details/{journalId}",
        R.string.journal_label,
        readableName = "Challenge Journal Details",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/challenge/journal/details/{journalId}"
            }
        ),
        navArgs = listOf(navArgument("journalId") { type = NavType.StringType })
    )

    data object ChallengeJournalUpdate : Screen(
        "/challenge/journal/update/{journalId}",
        R.string.journal_label,
        readableName = "Challenge Journal Update",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/challenge/journal/update/{journalId}"
            }
        ),
        navArgs = listOf(navArgument("journalId") { type = NavType.StringType })
    )

    data object ChallengeJournalCreate : Screen(
        "/challenge/journal/{parentId}",
        R.string.journal_label,
        readableName = "Challenge Journal Create",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/challenge/journal/{parentId}"
            }
        ),
        navArgs = listOf(navArgument("parentId") { type = NavType.StringType })
    )

    data object NoteDetail : Screen(
        "/notes/detail/{noteId}",
        R.string.notes_label,
        readableName = "Note Detail",
        navArgs = listOf(
            navArgument("noteId") {
                type = NavType.StringType
            }
        )
    )

    data object NotesScreen : Screen(
        "/notes/view",
        R.string.notes_label,
        readableName = "Notes",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/notes/view"
            }
        )
    )

    data object NotesStack : Screen(
        "/notes",
        R.string.notes_label,
    )

    data object You : Screen(
        "menu",
        R.string.you_label,
        readableName = "You",
    )

    data object ViewAll : Screen(
        "/view/all/{entityType}",
        R.string.view_all,
        readableName = "View All Entities",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/view/all/{entityType}"
            }
        ),
        navArgs = listOf(navArgument("entityType") { type = NavType.StringType })
    )

    data object ViewAllChallenges : Screen(
        "/learn/challenges",
        R.string.view_all_challenges,
        readableName = "View All Challenges",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/learn/challenges"
            },
        ),
    )

    data object ViewAllEvents : Screen(
        "/events",
        R.string.view_all_events,
        readableName = "View All Events",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/learn/events"
            },
        ),
    )

    data object MyProfile : Screen(
        "My Profile",
        R.string.my_profile_label,
        readableName = "My Profile",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/profile"
            }
        )
    )

    data object ReferralProgram : Screen(
        "/you/referral-program",
        R.string.referral_program,
        readableName = "Referral Program",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/settings/referral"
            }
        )
    )

    data object PublicProfile : Screen(
        "Public Profile",
        R.string.public_profile_label,
        readableName = "Public Profile",
    )

    data object Challenge : Screen(
        "Challenge",
        R.string.challenge_label,
        readableName = "Challenge",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/challenges/view/{challengeId}"
            }
        ),
        navArgs = listOf(navArgument("challengeId") { type = NavType.StringType })
    )

    data object DeveloperOptions : Screen(
        route = "Developer Options",
        readableName = "Developer Options",
        labelResId = R.string.developer_options
    )

    data object MeetupDetails : Screen(
        "/community/meetup/{meetupId}",
        R.string.meetup_detail_label,
        readableName = "Meetup Details",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/community/meetup/{meetupId}"
            }
        ),
        navArgs = listOf(navArgument("meetupId") { type = NavType.StringType })
    )

    data object DeepLinkTester : Screen(
        "Deep Link Tester",
        R.string.deep_link_tester,
        readableName = "Deep Link Tester",
    )

    data object DailyCall : Screen(
        "Daily Call",
        R.string.meetup_call,
        readableName = "Daily Call",
    )

    data object DailyCameraPreview : Screen(
        "Daily Camera Preview",
        R.string.daily_camera_preview,
        readableName = "Daily Camera Preview",
    )

    data object EventDetails : Screen(
        "/event",
        R.string.event_detail_label,
        readableName = "Event Details",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI/event/{id}"
            }
        ),
        navArgs = listOf(navArgument("id") { type = NavType.StringType })
    )

    data object FeedDetails : Screen(
        "Feed Details",
        R.string.feed_details,
        readableName = "Feed Details",
    )
}
