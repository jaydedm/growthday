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
        const val BACK_NAV = "backNav"
    }

    object Screens {
        const val JOURNAL = "journalScreen"
        const val LEARN = "learnScreen"
        const val DASHBOARD = "dashboardScreen"
        const val MENU = "menuScreen"
        const val SEARCH = "searchScreen"
        const val SIGN_UP = "signUpScreen"
        const val SIGN_IN = "signInScreen"
        const val FORGOT_PASSWORD = "forgotPasswordScreen"
        const val RESET_PASSWORD = "resetPasswordScreen"
        const val WELCOME = "welcomeScreen"
        const val PASSWORD_CHANGE_COMPLETE = "passwordResetComplete"
    }

    object Buttons {
        const val SIGN_UP_SUBMIT = "signUpButton"
        const val SIGN_IN_BUTTON = "signInButton"
        const val SIGN_OUT_BUTTON = "signOutButton"
        const val FREE_TRIAL_BUTTON = "freeTrialButton"
        const val TOGGLE_VISIBILITY = "toggleVisibility"
        const val FORGOT_PASSWORD_BUTTON = "forgotPassword"
        const val FORGOT_PASSWORD_SEND_CODE = "forgotPasswordSendCode"
        const val FORGOT_PASSWORD_HAVE_CODE = "alreadyHaveCode"
        const val RESET_PASSWORD_SUBMIT_BUTTON = "resetPasswordSubmit"
        const val CONTINUE_TO_APP = "continueToApp"
        const val RESET_PASSWORD_CHANGE_BUTTON = "changeEmail"
        const val WELCOME_PICK_PLAN = "pickPlan"
        const val WELCOME_SIGN_IN = "welcomeSignIn"
        const val UNAUTH_BACK_NAV = "unauthStackBackNav"
    }

    object Icons {
        const val SHOW_PASSWORD = "showPassword"
        const val HIDE_PASSORD = "hidePassword"
    }

    object Inputs {
        const val SIGN_IN_PASSWORD = "signInPasswordField"
        const val SIGN_IN_EMAIL = "signInEmailField"
        const val SIGN_UP_EMAIL = "signUpEmailField"
        const val SIGN_UP_PASSWORD = "signUpPasswordField"
        const val FORGOT_PASSWORD_EMAIL_FIELD = "passwordResetEmail"
        const val RESET_PASSWORD_CONFIRMATION_CODE = "confirmationCode"
        const val RESET_PASSWORD_FIELD = "newPassword"
        const val RESET_PASSWORD_CONFIRM_FIELD = "confirmNewPassword"
    }

    const val LOADING_INDICATOR = "loading"
}
