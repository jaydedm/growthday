package com.growthday.growthday.navigation

import androidx.annotation.StringRes
import com.growthday.growthday.R
import org.jetbrains.annotations.NonNls


sealed class Screen(
    @NonNls val route: String,
    @StringRes val labelResId: Int,
) {
    data object SignIn : Screen(
        "signIn",
        R.string.sign_in,
    )

    data object SignUp : Screen(
        "signUp",
        R.string.sign_up,
    )

    data object ForgotPassword : Screen(
        "forgotPassword",
        R.string.forgot_password
    )

    data object PasswordChangeComplete : Screen(
        "passwordChangeComplete",
        R.string.password_change_complete
    )

    data object ResetPassword : Screen(
        "resetPassword",
        R.string.reset_password
    )

    data object Dashboard : Screen(
        "dashboard",
        R.string.home_label,
    )

    data object Journal : Screen(
        "journal",
        R.string.journal_label,
    )

    data object Plan : Screen(
        "plan",
        R.string.plans_label,
    )

    data object LifeScores : Screen(
        "lifescores",
        R.string.life_scores_label,
    )

    data object Learn : Screen(
        "learn",
        R.string.learn_label,
    )

    data object Challenges : Screen(
        "challenges",
        R.string.challenges_label,
    )

    data object Search : Screen(
        "search",
        R.string.search_label
    )

    data object Menu : Screen(
        "menu",
        R.string.menu_label
    )
}

sealed class NavStack(
    @NonNls val route: String
) {
    data object ForgotPassword : NavStack(
        "forgotPasswordStack"
    )
}

