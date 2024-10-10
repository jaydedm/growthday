package com.growthday.navigation

import androidx.annotation.StringRes
import com.growthday.R
import org.jetbrains.annotations.NonNls


sealed class Screen(
    @NonNls val route: String,
    @StringRes val labelResId: Int,
) {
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
    )

    data object Journal : Screen(
        "Journal",
        R.string.journal_label,
    )

    data object Plan : Screen(
        "Plan",
        R.string.plans_label,
    )

    data object LifeScores : Screen(
        "Life Scores",
        R.string.life_scores_label,
    )

    data object Learn : Screen(
        "Learn",
        R.string.learn_label,
    )

    data object Community : Screen(
        "Community",
        R.string.community_label
    )

    data object Search : Screen(
        "Search",
        R.string.search_label
    )

    data object BrendonAIWebView : Screen(
        "BrendonAI WebView",
        R.string.brendonai_webview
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
        R.string.view_all
    )

    data object ViewAllChallenges : Screen(
        "View All Challenges",
        R.string.view_all_challenges
    )

    data object MyProfile : Screen(
        "My Profile",
        R.string.my_profile_label,
    )

    data object PublicProfile : Screen(
        "Public Profile",
        R.string.public_profile_label,
    )

    data object Challenge : Screen(
        "Challenge",
        R.string.challenge_label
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
}
