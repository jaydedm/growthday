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
        const val GOOGLE_SSO_BUTTON = "Google-Sign-In-Button"
        const val FACEBOOK_SSO_BUTTON = "Facebook-Sign-In-Button"
        const val SIGN_UP_SUBMIT = "Sign-Up-Button"
        const val SIGN_IN = "Sign-In-Button"
        const val SIGN_OUT = "Sign-Out-Button"
        const val FREE_TRIAL = "Free-Trial-Button"
        const val TOGGLE_VISIBILITY = "Toggle-Visibility"
        const val FORGOT_PASSWORD = "Forgot-Password-Button"
        const val SEND_VERIFICATION_CODE = "Send-Code-Button"
        const val FORGOT_PASSWORD_HAVE_CODE = "Skip-Send-Code-Button"
        const val RESET_PASSWORD_SUBMIT = "Submit-Code-Button"
        const val CONTINUE_TO_APP = "Continue-To-App-Button"
        const val RESET_PASSWORD_CHANGE_BUTTON = "Change-Email-Button"
        const val PICK_PLAN = "Pick-Plan-Button"
        const val UNAUTH_BACK_NAV = "Navigate-Back-Icon-Button"
        const val BACK_TO_SIGN_IN = "Back-To-Sign-In-Button"
    }

    object Icons {
        const val SHOW_PASSWORD = "Show-Password-Icon-Button"
        const val HIDE_PASSWORD = "Hide-Password-Icon-Button"
    }

    object Inputs {
        const val EMAIL = "Email-Input"
        const val PASSWORD = "Password-Input"
        const val VERIFICATION_CODE = "Code-Input"
        const val CONFIRM_NEW_PASSWORD = "Confirm-Password-Input"
    }

    object Carousels {
        const val WELCOME = "Welcome-Screen-Carousel"
    }

    const val LOADING_INDICATOR = "loading"
}
