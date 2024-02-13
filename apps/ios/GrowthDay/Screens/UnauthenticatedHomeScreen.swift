import Foundation
import SwiftUI

struct UnAuthenticatedHomeScreen: View {
    var body: some View {
        NavigationStack {        
            VStack {
                NavigationLink("Sign Up") {
                    SignUpScreen()
                }.accessibilityIdentifier(TestID.Buttons.landingPageSignUpButton)
                NavigationLink("Sign In") {
                    SignInScreen()
                }.accessibilityIdentifier(TestID.Buttons.landingPageSignInButton)
            }
        }
    }
}
