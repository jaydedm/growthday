import Foundation

struct TestingHelper {
    
    static var isTesting: Bool {
        ProcessInfo.processInfo.environment["--testing"] == "1" || ProcessInfo.processInfo.arguments.contains("--ui-testing")
    }
}

struct TestID {
    
    static let learnScreen = "learnScreen"
    static let searchScreen = "searchScreen"
    static let menuScreen = "menuScreen"
    static let userIdText = "userIdText"
    
    enum Nav {
        static let homeTab = "homeTab"
        static let learnTab = "learnTab"
        static let searchTab = "searchTab"
        static let menuTab = "menuTab"
    }
    
    enum Buttons {
        static let goHome = "goHomeButton"
        static let signOutButton = "signOutButton"
        static let signInSubmitButton = "signInSubmitButton"
        static let signUpScreenLink = "signUpScreenLink"
        static let signUpSubmitButton = "signUpSubmitButton"
        static let landingPageSignUpButton = "landingPageSignUpButton"
        static let landingPageSignInButton = "landingPageSignInButton"
    }
    
    enum Inputs {
        static let signInEmailField = "signInEmailField"
        static let signInPasswordField = "signInPasswordField"
        static let signUpEmailField = "signUpEmailField"
        static let signUpPasswordField = "signUpPasswordField"
    }
    
}
