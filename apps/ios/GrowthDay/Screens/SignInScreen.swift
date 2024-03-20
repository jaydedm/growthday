import SwiftUI

struct SignInScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(AnalyticsService.self) private var analytics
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
        SignInButton(
            email: $email,
            password: $password
        )
        SignUpLink()
        Spacer()
    }
}

private struct SignInButton: View {
    @Binding var email: String
    @Binding var password: String
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(AnalyticsService.self) private var analytics
    
    var body: some View {
        Button("Sign In") {
            analytics.track(event: Click(
                id: TestID.Buttons.signInSubmitButton,
                type: .button,
                name: "Sign In"
            ))
            Task {
                await authSession.signIn(email: email, password: password)
            }
        }.accessibilityIdentifier(TestID.Buttons.signInSubmitButton)
    }
}

private struct SignUpLink: View {
    @Environment(AnalyticsService.self) private var analytics
    
    var body: some View {
        NavigationLink("Sign Up") {
            SignUpScreen()
        }
        .accessibilityIdentifier(TestID.Buttons.signUpScreenLink)
        .gesture(TapGesture().onEnded {
            analytics.track(event: Click(
                id: TestID.Buttons.signUpScreenLink,
                type: .button,
                name: "Sign In"
            ))
        })
    }
}

#Preview {
    SignInScreen()
}
