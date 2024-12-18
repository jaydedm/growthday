package com.growthday.utils

import org.jetbrains.annotations.NonNls

@NonNls
object Identifiers {

    const val SHOW_PASSWORD_ICON = "show-password-icon-button"
    const val HIDE_PASSWORD_ICON = "hide-password-icon-button"
    const val TOGGLE_VISIBILITY_BUTTON = "toggle-password-visible"
    const val LOADING_INDICATOR = "loading"

    object Nav {

        object AuthenticatedStack {
            const val bottomNavItem = "Bottom Nav Item - "
            const val title = "Unauthenticated Stack"
            const val bottomNav = "bottom-nav-bar"
            const val topAppBar = "top-app-bar"
        }

        object UnauthenticatedStack {
            const val title = "Authenticated Stack"
            const val backNavButton = "navigate-back-icon-button"
        }
    }

    object Screens {

        object Journal {
            const val title = "Journal"
        }

        object Learn {
            const val title = "Learn"
        }

        object Dashboard {
            const val title = "Home"
            const val featuredVideoCard = "featured-video-card"
        }

        object You {
            const val title = "You"
            const val signOutButton = "sign-out-button"
            const val feedbackButton = "feedback-button"
            const val privacyButton = "privacy-button"
            const val protectPrivacyButton = "protect-privacy-button"
            const val settingsButton = "settings-button"
            const val billingButton = "billing-button"
            const val referralButton = "referral-button"
            const val lifeScoresButton = "life-scores-button"
            const val checklistsButton = "checklists-button"
            const val notesButton = "notes-button"
            const val myProfileButton = "my-profile-button"
            const val developerOptionsButton = "developer-options-button"
        }

        object Search {
            const val title = "Search"
        }

        object SignUp {
            const val title = "Sign Up"
            const val emailField = "sign-up-email-input"
            const val passwordField = "sign-up-password-input"
            const val submitButton = "sign-up-button"
            const val googleSsoButton = "google-sign-up-button"
            const val facebookSsoButton = "facebook-sign-up-button"
            const val signupPage = "sign-up-page"
        }

        object SignIn {
            const val title = "Sign In"
            const val submitButton = "sign-in-button"
            const val emailField = "sign-in-email-input"
            const val passwordField = "sign-in-password-input"
            const val freeTrialButton = "free-trial-button"
            const val forgotPasswordButton = "forgot-password-button"
            const val signinPage = "sign-in-page"
        }

        object Onboarding {
            const val paywallPage = "paywall-page"
            const val trialStartedPage = "trial-started-page"
            const val postPurchaseSurvayPage = "post-purchase-survay-page"
            const val intentCollectionPage = "onboarding-intent-page"
            const val intentCollectionNextButton = "onboarding-intent-next-button"
            const val upsellValuePage = "upsell-value-page"
            const val upsellValueNextButton = "upsell-value-next-button"
            const val profileCompletePage = "profile-complete-page"
            const val profileCompleteSubmitButton = "profile-complete-submit-button"
            const val firstNameField = "first-name-input"
            const val lastNameField = "last-name-input"
            const val phoneNumberField = "phone-number-input"
            const val preparingExperiencePage = "preparing-experience-page"
            const val notificationPage = "notification-page"
            const val notificationNextButton = "notification-next-button"
            const val notificationSkipButton = "notification-skip-button"
        }

        object ForgotPassword {
            const val forgotPasswordPage = "forgot-password-page"
            const val title = "Forgot Password"
            const val emailField = "forgot-password-email-input"
            const val sendCodeButton = "send-code-button"
            const val haveCodeButton = "have-code-button"
            const val backToSignInButton = "back-to-sign-in-button"
        }

        object ResetPassword {
            const val resetPasswordPage = "reset-password-page"
            const val title = "Reset Password"
            const val passwordField = "reset-password-password-input"
            const val confirmPasswordField = "reset-password-confirm-password-input"
            const val verificationCodeField = "verification-code-input"
            const val submitCodeButton = "submit-code-button"
            const val changeEmailButton = "change-email-button"
            const val resendCodeButton = "resend-code-button"
        }

        object Welcome {
            const val welcomePage = "welcome-page"
            const val title = "Welcome"
            const val carousel = "welcome-screen-carousel"
            const val carouselCard = "welcome-screen-carousel-card"
            const val signInButton = "welcome-page-sign-in-button"
            const val signUpButton = "welcome-page-sign-up-button"
        }

        object PasswordChangeComplete {
            const val passwordChangedPage = "password-changed-page"
            const val title = "Password Change Complete"
            const val continueToAppButton = "continue-to-app-button"
        }

        object Lifescores {
            const val title = "Lifescores"
            const val shareButton = "lifescores-share-button"
        }

        object Challenge {
            const val title = "Challenge"
            const val shareButton = "challenge-share-button"
        }

        object Meetup {
            const val title = "Meetup"
            const val shareButton = "meetup-share-button"
        }

        object Event {
            const val title = "Event"
            const val shareButton = "event-share-button"
        }
    }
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
