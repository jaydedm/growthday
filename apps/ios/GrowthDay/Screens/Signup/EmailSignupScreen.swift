import Amplify
import SwiftUI

struct EmailSignupScreen: View {
    var onAccountCreated: () -> Void = {}
    var onLogin: () -> Void = {}

    @Environment(AuthSessionModel.self) private var authSession
    @State private var email = ""
    @State private var password = ""
    @State private var hasError = false
    @State private var errorMessage = ""
    @State private var shouldShowPassword = false
    @State private var isSigningUp = false

    var body: some View {
        if isSigningUp {
            ProgressScreen()
        } else {
            VStack {
                Spacer()
                
                LogoView()
                
                TitleView(
                    title: "Create your account", subtitle: nil
                )
                
                Spacer(minLength: 12)
                
                VStack(spacing: 16) {
                    EmailInputField(email: $email, placeholder: "Email Address") {
                        Analytics.track(
                            event: Click(
                                id: Identifiers.Screens.SignUp.emailField,
                                type: .text,
                                parentId: Identifiers.Screens.SignUp.emailSignupPage,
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
                    
                    AlreadyHaveAccountView(
                        parentId: Identifiers.Screens.SignUp.emailSignupPage)
                }
                
                Spacer()
                
                ActionButton(
                    text: "Create Account",
                    color: Color(
                        UIColor(hexString: "#FF770E")!),
                    asyncAction: handleCreateAccount
                )
                
                SignupDisclaimerTextView()
            }
            .onAppear {
                Analytics.screen(Identifiers.Screens.SignUp.emailSignupPage)
            }
            .padding(.horizontal, 16)
            .background {
                Image("background-step1")
                    .resizable()
                    .scaledToFill()
                    .ignoresSafeArea()
            }
            .track("Email Signup")
        }
    }

    private func handleCreateAccount() async {
        guard !email.isEmpty, !password.isEmpty else {
            errorMessage = "Please enter both email and password."
            hasError = true
            return
        }
        if !Validators.validateEmail(email) {
            withAnimation { hasError = true }
            errorMessage = "Please enter a valid email address"
            return
        }
        if !Validators.validatePassword(password) {
            withAnimation { hasError = true }
            errorMessage =
                "Password must have at least 8 characters. Choose a mixture of upper and lower case letters, numbers, and symbols."
            return
        }
        
        dismissKeyboard()

        Analytics.track(
            event: Click(
                id: Identifiers.Screens.SignUp.submitButton,
                type: .button,
                parentId: Identifiers.Screens.SignUp.emailSignupPage,
                name: "Create Account"
            ))

        do {
            try await authSession.signUp(email: email, password: password)
        } catch let error {
            withAnimation { hasError = true }
            if let authError = error as? AuthError {
                if authError.errorDescription.contains("ACCOUNT_EXISTS_ERROR") {
                    errorMessage = "An account with this email already exists. Please log in or reset your password."
                    return
                }
            }
            errorMessage = error.localizedDescription
        }

        isSigningUp = true;
        onAccountCreated()
    }
}

// Preview
#Preview {
    EmailSignupScreen().environment(AuthSessionModel())
}
