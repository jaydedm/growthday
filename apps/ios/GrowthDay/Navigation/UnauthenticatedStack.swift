import Foundation
import SwiftUI

struct UnauthenticatedStack: View {
    @State var navigation = Navigation()
    
    var body: some View {
        NavigationStack(path: $navigation.screens) {
            WelcomeScreen()
            .navigationDestination(for: Screen.self) {screen in
                switch screen {
                case .welcome:
                    WelcomeScreen()
                case .signIn:
                    SignInScreen()
                case .signUp:
                    SignUpScreen()
                }
            }
        }
        .environment(navigation)
    }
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
}

enum Screen: Hashable {
    case welcome
    case signIn
    case signUp
}
