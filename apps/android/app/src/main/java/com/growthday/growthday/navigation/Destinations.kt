package com.growthday.growthday.navigation

import androidx.annotation.StringRes
import com.growthday.growthday.R

sealed class Destination(
    val route: String,
    @StringRes val labelResId: Int,
) {
    data object SignIn : Destination(
        "signIn",
        R.string.auth_sign_in_submit,
    )

    data object SignUp : Destination(
        "signUp",
        R.string.auth_sign_up_submit,
    )

    data object Dashboard : Destination(
        "dashboard",
        R.string.home_label,
    )

    data object Journal : Destination(
        "journal",
        R.string.journal_label,
    )

    data object Plan : Destination(
        "plan",
        R.string.plans_label,
    )

    data object LifeScores : Destination(
        "lifescores",
        R.string.life_scores_label,
    )

    data object Learn : Destination(
        "learn",
        R.string.learn_label,
    )

    data object Challenges : Destination(
        "challenges",
        R.string.challenges_label,
    )

    data object Search : Destination(
        "search",
        R.string.search_label
    )

    data object Menu : Destination(
        "menu",
        R.string.menu_label
    )
}