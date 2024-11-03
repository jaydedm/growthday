import Amplify
import SwiftUI

struct EmailLoginScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    @State private var email = ""
    @State private var password = ""
    @State private var hasError = false
    @State private var errorMessage = ""
    @State private var isPasswordForgotten = false
    @State private var isEmailSignupPresented = false
    @State private var shouldShowPassword = false

    var body: some View {
        VStack {
            Spacer()
            VStack(spacing: 16) {
                LogoView()
                TitleView(title: "Log in to your account")
                EmailInputField(email: $email, placeholder: "Email Address")
                PasswordInputField(
                    password: $password,
                    shouldShowPassword: $shouldShowPassword,
                    placeholder: "Password"
                )
                if hasError {
                    ErrorTextView(errorMessage: errorMessage)
                }

                Button(action: handleForgotPassword) {
                    Text("Forgot Password?")
                        .foregroundColor(.blue)
                        .typography(.bodySmall)
                        .padding(.bottom, 24)
                }
                .navigationDestination(
                    isPresented: $isPasswordForgotten,
                    destination: { ForgotPasswordScreen() }
                )

                Button(action: handleLogin) {
                    Text("Log In")
                        .foregroundColor(.white)
                        .fontWeight(.semibold)
                        .frame(maxWidth: .infinity)
                        .padding()
                        .background(Color.orange)
                        .cornerRadius(30)
                }
            }
            .padding(.horizontal, 16)
            .padding(.bottom, 32)

            HStack {
                Text("Don't have an account?")
                    .foregroundColor(.white)
                    .typography(.bodySmall)
                Button(
                    action: handleSignup,
                    label: {
                        Text("Signup")
                            .font(.footnote)
                            .fontWeight(.semibold)
                            .foregroundColor(.blue)
                    }
                )
                .navigationDestination(
                    isPresented: $isEmailSignupPresented,
                    destination: { EmailSignupScreen() }
                )

            }
            .font(.footnote)
            .padding(.bottom, 10)

            Spacer()
        }
        .background(
            Image("background-step1")
                .resizable()
                .scaledToFill()
                .ignoresSafeArea()
        )
    }

    private func handleLogin() {
        withAnimation { hasError = false }
        guard !email.isEmpty, !password.isEmpty else {
            withAnimation { hasError = true }
            errorMessage = "Please enter both email and password."
            hasError = true
            return
        }

        Task {
            do {
                try await authSession.signIn(email: email, password: password)
                Analytics.track(
                    event: Click(
                        id: Identifiers.Screens.SignIn.submitButton,
                        type: .button,
                        name: "Login"
                    ))
            } catch let error as AuthError {
                withAnimation { hasError = true }
                errorMessage = error.errorDescription
                return
            }
        }
    }

    private func handleForgotPassword() {
        Analytics.track(
            event: Click(
                id: Identifiers.Screens.SignIn.forgotPasswordButton,
                type: .button,
                parentId: Identifiers.Screens.SignIn.emailSigninPage,
                name: "Forgot Password?"
            ))

        isPasswordForgotten = true
    }

    private func handleSignup() {
        Analytics.track(
            event: Click(
                id: Identifiers.Screens.SignUp.emailSignUpButton,
                type: .button,
                parentId: Identifiers.Screens.SignIn.emailSigninPage,
                name: "Signup"
            ))

        isEmailSignupPresented = true
    }
}

// Placeholder extension for text fields
extension View {
    func placeholder<Content: View>(
        when shouldShow: Bool,
        alignment: Alignment = .leading,
        @ViewBuilder placeholder: () -> Content
    ) -> some View {
        ZStack(alignment: alignment) {
            if shouldShow { placeholder() }
            self
        }
    }
}

// Preview
#Preview {
    EmailLoginScreen().environment(AuthSessionModel())
}
