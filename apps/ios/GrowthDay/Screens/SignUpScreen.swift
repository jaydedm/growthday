import SwiftUI

struct SignUpScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    @State private var email: String = ""
    @State private var password: String = ""
    
    var body: some View {
        Spacer()
        VStack {
            Form {
                TextField("Email", text: $email)
                    .accessibilityIdentifier(Identifiers.Screens.SignUp.emailField)
                SecureField("Password", text: $password)
                    .accessibilityIdentifier(Identifiers.Screens.SignUp.passwordField)
            }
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
    }
}

#Preview {
    SignUpScreen().environment(AuthSessionModel())
}
