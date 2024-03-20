import Foundation

struct TestingHelper {
    
    static var isTesting: Bool {
        ProcessInfo.processInfo.environment["--testing"] == "1" || ProcessInfo.processInfo.arguments.contains("--ui-testing")
    }
}

struct TestID {
    
    static let userIdText = "userIdText"
    
    enum Screen {
        static let learn = "Learn"
        static let search = "Search"
        static let menu = "Menu"
        static let welcome = "Welcome"
        static let signIn = "Sign In"
        static let signUp = "Sign Up"
        static let dashboard = "Home"
    }
    
    enum Nav {
        static let homeTab = "home-tab"
        static let learnTab = "learn-tab"
        static let searchTab = "search-tab"
        static let menuTab = "menu-tab"
    }
    
    enum Buttons {
        static let goHome = "go-home-button"
        static let signOutButton = "sign-out-button"
        static let signInSubmitButton = "sign-in-button"
        static let signUpScreenLink = "sign-up-screen-link" // Will eventually be free trial button?
        static let signUpSubmitButton = "sign-up-button"
        static let welcomePagePickPlanButton = "welcome-page-pick-plan-button"
        static let welcomePageSignInButton = "welcome-page-sign-in-button"
    }
    
    enum Inputs {
        static let signInEmailField = "sign-in-email-input"
        static let signInPasswordField = "sign-in-password-input"
        static let signUpEmailField = "sign-up-email-input"
        static let signUpPasswordField = "sign-up-password-input"
    }
    
    enum Carousels {
        static let welcome = "welcome-screen-carousel"
        static let welcomeCard = "welcome-carousel-card"
    }
    
}
