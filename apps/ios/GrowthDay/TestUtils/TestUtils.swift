import Foundation

struct TestingHelper {
    
    static var isTesting: Bool {
        ProcessInfo.processInfo.environment["--testing"] == "1" || ProcessInfo.processInfo.arguments.contains("--ui-testing")
    }
}

struct Identifiers {
    struct MainTabNavigator {
        static let home = "home-tab"
        static let learn = "learn-tab"
        static let search = "search-tab"
        static let community = "community-tab"
        static let you = "you-tab"
    }
    
    struct Screens {
        enum Learn {
            static let title = "Courses"
            static let recommendationCarousel = "recommendations-entity-carousel"
        }
        
        enum Search {
            static let title = "Search"
        }
        
        enum Menu {
            static let title = "Menu"
            static let signOutButton = "Log out"
        }
        
        enum Welcome {
            static let title = "Welcome"
            static let welcomeCard = "welcome-carousel-card"
            static let PickPlanButton = "welcome-page-pick-plan-button"
            static let SignInButton = "welcome-page-sign-in-button"
        }
        
        enum SignIn {
            static let title = "Sign In"
            static let submitButton = "sign-in-button"
            static let emailField = "sign-in-email-input"
            static let passwordField = "sign-in-password-input"
            static let forgotPasswordButton = "forgot-password-button"
            static let googleSignInButton = "google-sign-in-button"
            static let facebookSignInButton = "facebook-sign-in-button"
            static let freeTrialButton = "free-trial-button"
            static let emailSigninPage = "email-sign-up-page"
        }
        
        enum SignUp {
            static let title = "Sign Up"
            static let screenLink = "sign-up-screen-link" // Will eventually be free trial button?
            static let submitButton = "sign-up-button"
            static let emailField = "sign-up-email-input"
            static let passwordField = "sign-up-password-input"
            static let googleSignInButton = "google-sign-in-button"
            static let facebookSignInButton = "facebook-sign-in-button"
            static let appleSignInButton = "apple-sign-in-button"
            static let googleSignUpButton = "google-sign-up-button"
            static let facebookSignUpButton = "facebook-sign-up-button"
            static let appleSignUpButton = "apple-sign-up-button"
            static let emailSignInButton = "email-sign-in-button"
            static let emailSignUpButton = "email-sign-up-button"
            static let signupPage = "sign-up-page"
            static let emailSignupPage = "email-sign-up-page"
        }
        
        enum Onboarding {
            static let intentCollectionPage = "onboarding-intent-page"
            static let intentCollectionNextButton = "onboarding-intent-next-button"
            
            static let upsellValuePage = "upsell-value-page"
            static let upsellValueNextButton = "upsell-value-next-button"
            
            
            static let profileCompletePage = "profile-complete-page"
            static let profileCompleteSubmitButton = "profile-complete-submit-button"
            static let firstNameField = "first-name-input"
            static let LastNameField = "last-name-input"
            static let PhoneNumberField = "phone-number-input"
            
            static let preparingExperiencePage = "preparing-experience-page"
            
            static let notificationPage = "notification-page"
            static let notificationNextButton = "notification-next-button"
            static let notificationSkipButton = "notification-skip-button"

            
        }
        
        enum Dashboard {
            static let title = "Home"
            static let welcomeMessage = "Hello, Striver!"
            static let featuredVideoCard = "featured-video-card"
        }
        
        enum ForgotPassword {
            static let sendCodeButton = "send-code-button"
            static let resendCodeButton = "resend-code-button"
            static let submitCodeButton = "submit-code-button"
            static let continueToAppButton = "continue-to-app-button"
        }
    }
}

