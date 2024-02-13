import SwiftUI

struct SignInScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    @State private var email: String = ""
    @State private var password: String = ""
    
    var body: some View {
        Spacer()
        
        VStack {
            TextField("Email", text: $email)
                .accessibilityIdentifier(TestID.Inputs.signInEmailField)
            SecureField("Password", text: $password)
                .accessibilityIdentifier(TestID.Inputs.signInPasswordField)
        }.padding(.horizontal, 64)
        
        Button("Sign In") {
            Task {
                await authSession.signIn(email: email, password: password)
            }
        }.accessibilityIdentifier(TestID.Buttons.signInSubmitButton)
        
        NavigationLink("Sign Up") {
            SignUpScreen()
        }.accessibilityIdentifier(TestID.Buttons.signUpScreenLink)
        
        Spacer()
    }
}

#Preview {
    SignInScreen()
}
