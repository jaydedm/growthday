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
    @State private var isSigningIn = false

    var body: some View {
        if isSigningIn {
            ProgressScreen()
        } else {
            VStack {
                Spacer()
                
                LogoView()
                
                TitleView(title: "Log in to your account")
                    .padding(.bottom, 12)
                
                VStack(spacing: 16) {
                    EmailInputField(email: $email, placeholder: "Email Address") {
                        Analytics.track(
                            event: Click(
                                id: Identifiers.Screens.SignIn.emailField,
                                type: .text,
                                parentId: Identifiers.Screens.SignIn.emailSigninPage,
                                name: "Email Address"
                            )
                        )
                    }
                    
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
                }
                
                Spacer()
                
                ActionButton(
                    text: "Log in",
                    color: Color(
                        UIColor(hexString: "#FF770E")!),
                    asyncAction: handleLogin
                )
                
                HStack {
                    Text("Don't have an account?")
                        .foregroundColor(.white)
                    Button(
                        action: handleSignup,
                        label: {
                            Text("Signup")
                                .foregroundColor(.blue)
                        }
                    )
                    .navigationDestination(
                        isPresented: $isEmailSignupPresented,
                        destination: { EmailSignupScreen() }
                    )
                    
                }
                .typography(.caption)
                .padding(.bottom, 24)
            }
            .padding(.horizontal, 16)
            .background {
                Image("background-step1")
                    .resizable()
                    .scaledToFill()
                    .ignoresSafeArea()
            }
            .onAppear {
                Analytics.screen(Identifiers.Screens.SignIn.emailSigninPage)
            }
            .track("Email Signin")
        }
    }

    private func handleLogin() async {
        withAnimation {
            hasError = false
        }
        
        // Validate inputs
        guard !email.isEmpty, !password.isEmpty else {
            showError(message: "Please enter both email and password.")
            return
        }
        
        dismissKeyboard()
        
        // Attempt sign in
        do {
            try await authSession.signIn(email: email, password: password)
            Analytics.track(
                event: Click(
                    id: Identifiers.Screens.SignIn.submitButton,
                    type: .button,
                    name: "Log in"
                )
            )
            withAnimation {
                isSigningIn = true
            }
        } catch let error as AuthError {
            showError(message: "Incorrect Username or Password")
        } catch {
            showError(
                message: "An unexpected error occurred. Please try again.")
        }
    }

    private func showError(message: String) {
        withAnimation {
            errorMessage = message
            hasError = true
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
