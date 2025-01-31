package com.growthday.navigation

import androidx.annotation.StringRes
import androidx.navigation.NamedNavArgument
import androidx.navigation.NavDeepLink
import androidx.navigation.NavType
import androidx.navigation.navArgument
import androidx.navigation.navDeepLink
import com.growthday.R
import org.jetbrains.annotations.NonNls

sealed class Screen(
    @NonNls val route: String,
    @StringRes val labelResId: Int,
    val eventName: String? = null,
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
                ?.eventName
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
        eventName = "Welcome"
    )

    data object SignIn : Screen(
        "sign-in",
        R.string.sign_in,
        eventName = "Email Signin",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI${DeepLinks.Unauthenticated.SIGN_IN.value}"
            }
        )
    )

    data object SignUp : Screen(
        "Sign Up",
        R.string.sign_up,
        eventName = "Email Signup",
    )

    data object ForgotPassword : Screen(
        "Forgot Password",
        R.string.forgot_password_screen,
        eventName = "Forgot Password"
    )

    data object PasswordChangeComplete : Screen(
        "Change Password Complete",
        R.string.password_change_complete,
        eventName = "Change Password Complete"
    )

    data object ResetPassword : Screen(
        "Confirm Password",
        R.string.reset_password,
        eventName = "Confirm Password"
    )

    data object Dashboard : Screen(
        "dashboard/{card}",
        R.string.home_label,
        eventName = "Dashboard",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = ROOT_URI + "dashboard/{card}"
            },
            navDeepLink {
                uriPattern = "https://app.growthday.com/#{card}"
            }
        ),
        navArgs = listOf(
            navArgument("card") {
                type = NavType.StringType
                nullable = true
                defaultValue = null
            }
        )
    )

    data object LifeScoresAssessment : Screen(
        "life-scores/assessments/{frequency}",
        R.string.lifescores_label,
        eventName = "LifeScores Assessment",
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

    data object LifeScoresHistory : Screen(
        "life-scores/history/{frequency}",
        R.string.lifescores_label,
        eventName = "LifeScores History",
        navArgs = listOf(
            navArgument("frequency") {
                type = NavType.StringType
                defaultValue = "daily"
            }
        )
    )

    data object LifeScoreStack : Screen(
        "life-scores",
        labelResId = R.string.life_scores_label,
    )

    data object Journal : Screen(
        "journal",
        R.string.journal_label,
        eventName = "Journal",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = ROOT_URI + "journal"
            },
            navDeepLink { // TODO: Refactor nav, should go directly to journal create screen
                uriPattern = ROOT_URI + "journal/add"
            }
        )
    )

    data object JournalList : Screen(
        "journal_list",
        R.string.journal,
        eventName = "Journal List"
    )

    data object JournalCreate : Screen(
        "journal_create",
        R.string.journal,
        eventName = "Journal Create",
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
        eventName = "Journal Update",
        navArgs = listOf(
            navArgument("journalId") { type = NavType.StringType },
        )
    )

    data object JournalDetail : Screen(
        "journal_detail",
        R.string.journal,
        eventName = "Journal Detail",
        navArgs = listOf(navArgument("journalId") { type = NavType.StringType })
    )

    data object Leaderboards : Screen(
        "Leaderboards",
        R.string.leaderboards,
        eventName = "Leaderboards",
    )

    data object LifeScores : Screen(
        "life-scores/summary",
        R.string.life_scores_label,
        eventName = "LifeScores",
    )

    data object Learn : Screen(
        "learn",
        R.string.learn_label,
        eventName = "Learn",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = ROOT_URI + "learn"
            },
            navDeepLink {
                uriPattern = ROOT_URI + "learn/{entityId}"
            },
            navDeepLink {
                uriPattern =
                    ROOT_URI + "learn/{entityId}/{childEntityId}"
            },
            navDeepLink {
                uriPattern =
                    "$ROOT_WEB_URL/learn"
            },
            navDeepLink {
                uriPattern =
                    "$ROOT_WEB_URL/learn/replays/{entityId}"
            },
            navDeepLink {
                uriPattern =
                    "$ROOT_WEB_URL/learn/courses/{entityId}/{childEntityId}"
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
        )
    )

    data object Checklist : Screen(
        "you/checklist",
        R.string.checklist,
        eventName = "Checklist",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = "$ROOT_URI${DeepLinks.Authenticated.CHECKLIST.value}"
            },
        ),
    )

    data object YouStack : Screen(
        "you",
        R.string.you_label,
    )

    data object Community : Screen(
        "community/{tab}",
        R.string.community_label,
        eventName = "Community",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = ROOT_URI + "community"
            },
            navDeepLink {
                uriPattern = ROOT_URI + "community/{tab}"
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
        "ai/{id}",
        R.string.brendonai_webview,
        eventName = "Brendon AI",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = ROOT_URI + "ai/{id}"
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
        eventName = "Notifications",
    )

    data object ChallengeJournalDetails : Screen(
        "challenge/journal/details/{journalId}",
        R.string.journal_label,
        eventName = "Challenge Journal Details",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = ROOT_URI + "challenge/journal/details/{journalId}"
            }
        ),
        navArgs = listOf(navArgument("journalId") { type = NavType.StringType })
    )

    data object ChallengeJournalUpdate : Screen(
        "challenge/journal/update/{journalId}",
        R.string.journal_label,
        eventName = "Challenge Journal Update",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = ROOT_URI + "challenge/journal/update/{journalId}"
            }
        ),
        navArgs = listOf(navArgument("journalId") { type = NavType.StringType })
    )

    data object ChallengeJournalCreate : Screen(
        "challenge/journal/{parentId}",
        R.string.journal_label,
        eventName = "Challenge Journal Create",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = ROOT_URI + "challenge/journal/{parentId}"
            }
        ),
        navArgs = listOf(navArgument("parentId") { type = NavType.StringType })
    )

    data object NoteDetail : Screen(
        "notes/detail/{noteId}",
        R.string.notes_label,
        eventName = "Note Detail",
        navArgs = listOf(
            navArgument("noteId") {
                type = NavType.StringType
            }
        )
    )

    data object NotesScreen : Screen(
        "notes/view",
        R.string.notes_label,
        eventName = "Notes",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = ROOT_URI + "notes/view"
            }
        )
    )

    data object NotesStack : Screen(
        "notes",
        R.string.notes_label,
    )

    data object You : Screen(
        "menu",
        R.string.you_label,
        eventName = "You",
    )

    data object ViewAll : Screen(
        "learn/all/{entityType}",
        R.string.view_all,
        eventName = "View All Entities",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = ROOT_URI + "learn/all/{entityType}"
            }
        ),
        navArgs = listOf(navArgument("entityType") { type = NavType.StringType })
    )

    data object ViewAllChallenges : Screen(
        "learn/all/challenges",
        R.string.view_all_challenges,
        eventName = "View All Challenges",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = ROOT_URI + "learn/all/challenges"
            },
        ),
    )

    data object ViewAllEvents : Screen(
        "events",
        R.string.view_all_events,
        eventName = "View All Events",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = ROOT_URI + "learn/all/events"
            },
        ),
    )

    data object MyProfile : Screen(
        "profile",
        R.string.my_profile_label,
        eventName = "My Profile",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = ROOT_URI + "profile"
            }
        )
    )

    data object ReferralProgram : Screen(
        "referral-program",
        R.string.referral_program,
        eventName = "Referral",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = ROOT_URI + "settings/referral"
            }
        )
    )

    data object Billing : Screen(
        "billing",
        R.string.billing_membership,
        eventName = "Billing",
    )

    data object Settings : Screen(
        "settings",
        R.string.settings,
        eventName = "Settings",
    )

    data object ChangeEmail : Screen(
        "account_info/email",
        R.string.settings_email_title,
        eventName = "Change Email",
    )

    data object ChangeTimeZone : Screen(
        "account_info/timezone",
        R.string.settings_time_zone_title,
        eventName = "Change Time Zone",
    )

    data object ChangePassword : Screen(
        "account_info/change_password",
        R.string.settings_password_content,
        eventName = "Change Password",
    )

    data object ChangeName : Screen(
        "account_info/name",
        R.string.name_label,
        eventName = "Change Name",
    )

    data object ChangePhone : Screen(
        "account_info/phone",
        R.string.name_phone,
        eventName = "Change Phone",
    )

    data object Feedback : Screen(
        "Feedback",
        R.string.feedback,
        eventName = "Feedback",
    )

    data object ChangeZipCode : Screen(
        "account_info/zip_code",
        R.string.settings_zip_code_title,
        eventName = "Change Zipcode",
    )

    data object PublicProfile : Screen(
        "Public Profile",
        R.string.public_profile_label,
        eventName = "Public Profile",
    )

    data object Privacy : Screen(
        "Privacy",
        R.string.privacy,
        eventName = "Privacy",
    )

    data object Challenge : Screen(
        "Challenge",
        R.string.challenge_label,
        eventName = "Challenge",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = ROOT_URI + "challenges/view/{challengeId}"
            },
            navDeepLink {
                uriPattern = "$ROOT_WEB_URL/learn/challenges/{challengeId}"
            }
        ),
        navArgs = listOf(navArgument("challengeId") { type = NavType.StringType })
    )

    data object DeveloperOptions : Screen(
        route = "Developer Options",
        eventName = "Developer Options",
        labelResId = R.string.developer_options
    )

    data object MeetupDetails : Screen(
        "community/meetup/{meetupId}",
        R.string.meetup_detail_label,
        eventName = "Meetup Details",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = ROOT_URI + "community/meetup/{meetupId}"
            },
            navDeepLink {
                uriPattern = "$ROOT_WEB_URL/meetups/{meetupId}"
            }
        ),
        navArgs = listOf(navArgument("meetupId") { type = NavType.StringType })
    )

    data object DeepLinkTester : Screen(
        "Deep Link Tester",
        R.string.deep_link_tester,
        eventName = "Deep Link Tester",
    )

    data object DailyCall : Screen(
        "Daily Call",
        R.string.meetup_call,
        eventName = "Daily Call",
    )

    data object DailyCameraPreview : Screen(
        "Daily Camera Preview",
        R.string.daily_camera_preview,
        eventName = "Daily Camera Preview",
    )

    data object EventDetails : Screen(
        "learn/event",
        R.string.event_detail_label,
        eventName = "Event Details",
        deepLinks = listOf(
            navDeepLink {
                uriPattern = ROOT_URI + "learn/event/{id}"
            },
            navDeepLink {
                uriPattern = "$ROOT_WEB_URL/learn/events/{id}"
            }
        ),
        navArgs = listOf(navArgument("id") { type = NavType.StringType })
    )

    data object FeedDetails : Screen(
        "Feed Details",
        R.string.feed_details,
        eventName = "Feed Details",
    )

    data object IntentCollection : Screen(
        "intent_collection",
        0,
        eventName = "Intent Collection"
    ) // Intent Collection

    data object UpsellValue : Screen(
        "upsell_value",
        0,
        eventName = "Upsell Value"
    )

    data object TrialStarted : Screen(
        "trial_started",
        0,
        eventName = "Trial Start"
    )

    data object OnboardingNotifications : Screen(
        "onboarding_notifications",
        0,
        eventName = "Enable Notifications"
    )

    data object ProfileCompletion : Screen(
        "profile_completion",
        0,
        eventName = "Profile Completion"
    )

    data object PreparingExperience : Screen(
        "preparing_experience",
        0,
        eventName = "Preparing Experience"
    )

    data object PostPurchaseSurvey : Screen(
        "post_purchase_survey",
        0,
        eventName = "Post Purchase Survey"
    )

    data object Paywall : Screen(
        "paywall",
        0,
        eventName = "Paywall"
    )

    data object OnboardingPaywall : Screen(
        "onboarding_paywall",
        0,
        eventName = "Onboarding Paywall"
    )
}
