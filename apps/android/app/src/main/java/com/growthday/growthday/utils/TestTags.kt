package com.growthday.growthday.utils

import org.jetbrains.annotations.NonNls

@NonNls
object TestTags {

    object Nav {
        const val AUTH_STACK = "authenticatedStack"
        const val UNAUTH_STACK = "unauthenticatedStack"
        const val BOTTOM_NAV_ITEM = "bottomNavItem_"
        const val BOTTOM_NAV = "bottomNavBar"
        const val TOP_APP_BAR = "topAppBar"
    }

    object Screens {
        const val JOURNAL = "Journal"
        const val LEARN = "Learn"
        const val DASHBOARD = "Home"
        const val MENU = "Menu"
        const val SEARCH = "Search"
        const val SIGN_UP = "Sign Up"
        const val SIGN_IN = "Sign In"
        const val FORGOT_PASSWORD = "Forgot Password"
        const val RESET_PASSWORD = "Reset Password"
        const val WELCOME = "Welcome"
        const val PASSWORD_CHANGE_COMPLETE = "Password Change Complete"
    }

    object Buttons {
        const val GOOGLE_SSO_BUTTON = "google-sign-in-button"
        const val FACEBOOK_SSO_BUTTON = "facebook-sign-in-button"
        const val SIGN_UP_SUBMIT = "sign-up-button"
        const val SIGN_IN = "sign-in-button"
        const val SIGN_OUT = "sign-out-button"
        const val FREE_TRIAL = "free-trial-button"
        const val TOGGLE_VISIBILITY = "toggle-visibility"
        const val FORGOT_PASSWORD = "forgot-password-button"
        const val SEND_VERIFICATION_CODE = "send-code-button"
        const val FORGOT_PASSWORD_HAVE_CODE = "skip-send-code-button"
        const val RESET_PASSWORD_SUBMIT = "submit-code-button"
        const val CONTINUE_TO_APP = "continue-to-app-button"
        const val RESET_PASSWORD_CHANGE_BUTTON = "change-email-button"
        const val PICK_PLAN = "pick-plan-button"
        const val UNAUTH_BACK_NAV = "navigate-back-icon-button"
        const val BACK_TO_SIGN_IN = "back-to-sign-in-button"
    }

    object Icons {
        const val SHOW_PASSWORD = "show-password-icon-button"
        const val HIDE_PASSWORD = "hide-password-icon-button"
    }

    object Inputs {
        const val EMAIL = "email-input"
        const val PASSWORD = "password-input"
        const val VERIFICATION_CODE = "code-input"
        const val CONFIRM_NEW_PASSWORD = "confirm-password-input"
    }

    object Carousels {
        const val WELCOME = "welcome-screen-carousel"
    }

    const val LOADING_INDICATOR = "loading"
}

fun String.kebabToTitleCase(): String {
    return this.split("-")
        .joinToString(" ") { id ->
            id.replaceFirstChar {
                if (it.isLowerCase()) it.titlecase()
                else it.toString()
            }
        }
}
