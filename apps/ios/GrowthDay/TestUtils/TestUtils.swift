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
            static let emailSigninPage = "email-signup-page"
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
            static let emailSignInButton = "email-sign-in-button"
            static let emailSignUpButton = "email-sign-up-button"
            static let signupPage = "signup-page"
            static let emailSignupPage = "email-signup-page"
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

