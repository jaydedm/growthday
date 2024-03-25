import Foundation
import SwiftUI

struct UnauthenticatedStack: View {
    @State var navigation = Navigation()
    @State var forgotPasswordForm = ForgotPasswordForm()
    
    func trackScreen() {
        if (navigation.screens.isEmpty) {
            Analytics.screen(Identifiers.Screens.Welcome.title)
            return
        }
        
        if let screenName = navigation.screens.last {
            Analytics.screen(screenName.rawValue)
        }
    }
    
    var body: some View {
        NavigationStack(path: $navigation.screens) {
            WelcomeScreen()
                .navigationDestination(for: Screen.self, destination: navigation.destinationView)
                .onAppear(perform: trackScreen)
                .onChange(of: navigation.screens, trackScreen)
        }
        .environment(navigation)
        .environment(forgotPasswordForm)
    }
}

@Observable class ForgotPasswordForm {
    var email = ""
    var code = ""
    var newPassword = ""
    var confirmNewPassword = ""
}

@Observable class Navigation {
    var screens: [Screen] = []
    
    func goBack() -> () {
        if !screens.isEmpty {
            screens.removeLast()
        }
    }
    
    func navigate(screen: Screen) {
        screens.append(screen)
    }
    
    @ViewBuilder
    func destinationView(for screen: Screen) -> some View {
        switch screen {
        case .welcome:
            WelcomeScreen()
        case .signIn:
            SignInScreen()
        case .signUp:
            SignUpScreen()
        case .forgotPassword:
            ForgotPasswordScreen()
        case .confirmPassword:
            ConfirmPasswordScreen()
        case .changePasswordComplete:
            ChangePasswordCompleteScreen()
        }
    }
}

enum Screen: String, Hashable {
    case welcome = "Welcome"
    case signIn = "Sign In"
    case signUp = "Sign Up"
    case forgotPassword = "Forgot Password"
    case confirmPassword = "Confirm Password"
    case changePasswordComplete = "Change Password Complete"
}
