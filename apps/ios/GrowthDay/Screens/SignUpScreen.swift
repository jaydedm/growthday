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
                    .accessibilityIdentifier(TestID.Inputs.signUpEmailField)
                SecureField("Password", text: $password)
                    .accessibilityIdentifier(TestID.Inputs.signUpPasswordField)
            }
        }
        Button("Sign Up") {
            Task {
                await authSession.signUp(email: email, password: password)
            }
        }.accessibilityIdentifier(TestID.Buttons.signUpSubmitButton)
    }
}

#Preview {
    SignUpScreen()
}
