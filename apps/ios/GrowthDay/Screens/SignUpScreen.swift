import SwiftUI

struct SignUpScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(AnalyticsService.self) private var analytics
    @State private var email: String = ""
    @State private var password: String = ""
    
    var body: some View {
        Spacer()
        VStack {
            Form {
                TextField("Email", text: $email)
                    .accessibilityIdentifier(TestID.Inputs.signUpEmailField)
                SecureField("Password", text: $password)
                    .accessibilityIdentifier(TestID.Inputs.signUpPasswordField)
            }
        }
        Button("Sign Up") {
            analytics.track(event: Click(
                id: TestID.Buttons.signUpSubmitButton,
                type: .button,
                name: "Sign Up"
            ))
            Task {
                await authSession.signUp(email: email, password: password)
            }
        }.accessibilityIdentifier(TestID.Buttons.signUpSubmitButton)
    }
}

#Preview {
    SignUpScreen()
}
