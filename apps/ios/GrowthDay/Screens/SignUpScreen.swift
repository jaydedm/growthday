import SwiftUI

struct SignUpScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(\.dismiss) private var dismiss
    @State private var email: String = ""
    @State private var password: String = ""

    var body: some View {
        VStack {
            Spacer()
            Text("⚠️ The sign up flow is a work-in-progress. You should be able to input your email and password to create an account below, but you will not receive offers or subscription types until after the Braze/RevenueCat integrations.")
                .typography(.bodySmall).padding()
            Spacer()
            Form {
                TextField("Email", text: $email)
                    .accessibilityIdentifier(Identifiers.Screens.SignUp.emailField)
                SecureField("Password", text: $password)
                    .accessibilityIdentifier(Identifiers.Screens.SignUp.passwordField)
            }
            Button("Sign Up") {
                Analytics.track(event: Click(
                    id: Identifiers.Screens.SignUp.submitButton,
                    type: .button,
                    name: "Sign Up"
                ))
                
                Task {
                    try await authSession.signUp(email: email, password: password)
                }
            }.accessibilityIdentifier(Identifiers.Screens.SignUp.submitButton)
            SocialSignInButtons()
        }
        .toolbar {
            Toolbars.welcomeToolbar(dismiss: dismiss)
        }
    }
}

#Preview {
    SignUpScreen().environment(AuthSessionModel())
}
