package com.growthday.enums

import com.growthday.R

enum class LeaderboardType(
    val titleResId: Int,
    val resetMessageResId: Int,
    val resetIconResId: Int,
    val tabIconResId: Int,
    val isMonthSelectable: Boolean
) {
    STREAKS(
        titleResId = R.string.streaks,
        resetMessageResId = R.string.streak_reset_message,
        resetIconResId = R.drawable.streak_icon_gray,
        tabIconResId = R.drawable.streak_icon,
        isMonthSelectable = true
    ),
    COINS(
        titleResId = R.string.coins,
        resetMessageResId = R.string.coin_reset_message,
        resetIconResId = R.drawable.growthcoin_gray,
        tabIconResId = R.drawable.growthcoin,
        isMonthSelectable = false
    ),
    AMBASSADORS(
        titleResId = R.string.ambassadors,
        resetMessageResId = R.string.referral_reset_message,
        resetIconResId = R.drawable.dollar_sign_gray,
        tabIconResId = R.drawable.dollar_sign,
        isMonthSelectable = false
    );
}


