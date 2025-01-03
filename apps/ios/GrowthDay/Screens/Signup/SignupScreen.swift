import Amplify
import SwiftUI

struct SignUpScreen: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(\.openURL) private var openUrl
    @State private var hasError = false
    @State private var errorMessage = ""
    @State private var isSigningUp = false
    
    var onLogin: () -> Void = {}
    var onEmailSignup: () -> Void = {}
    var onUserExists: () -> Void = {}

    var body: some View {
        if isSigningUp {
            ProgressScreen()
        } else {
            VStack(spacing: 28) {
                Spacer()
                
                LogoView()
                
                TitleView(
                    title: "Create a FREE GrowthDay account",
                    subtitle: "World's #1 system for self-improvement"
                )
                
                
                VStack {
                    SignInOptionsView(
                        onEmailSignup: onEmailSignup,
                        onProviderSignIn: signInWithProvider
                    )
                    
                    AlreadyHaveAccountView(
                        parentId: Identifiers.Screens.SignUp.signupPage)
                    if hasError {
                        ErrorTextView(errorMessage: errorMessage)
                    }
                }
                
                SignupDisclaimerTextView()
                
                Spacer()
            }
            .onAppear {
                Analytics.reset()
                Analytics.screen(Identifiers.Screens.SignUp.signupPage)
            }
            .padding(.horizontal, 16)
            .background {
                Image("background-step1")
                    .resizable()
                    .scaledToFill()
                    .ignoresSafeArea()
            }
            .track("Welcome")
        }
    }

    private func openURL(_ urlString: String) {
        if let url = URL(string: urlString) {
            UIApplication.shared.open(url)
            openUrl(URL(string: "https://www.growthday.com/privacy")!)
        }
    }

    private func signInWithProvider(authProvider: AuthProvider) {
        let providerName = String(describing: authProvider).capitalized
        let id: String
        switch authProvider {
        case .google:
            id = Identifiers.Screens.SignUp.googleSignUpButton
        case .facebook:
            id = Identifiers.Screens.SignUp.facebookSignUpButton
        case .apple:
            id = Identifiers.Screens.SignUp.appleSignUpButton
        default:
            id = Identifiers.Screens.SignUp.googleSignUpButton
        }
            
        Analytics.track(
            event: Click(
                id: id,
                type: .button,
                parentId: Identifiers.Screens.SignUp.signupPage,
                name: "Continue with \(providerName)"
            ))

        // Find the key window for presenting the authentication UI
        guard
            let window = UIApplication.shared.connectedScenes
                .compactMap({ $0 as? UIWindowScene })
                .flatMap({ $0.windows })
                .first(where: { $0.isKeyWindow })
        else {
            print("Unable to find the key window.")
            return
        }

        Task {
            do {
                // Perform social sign-in
                try await authSession.socialSignIn(
                    authProvider: authProvider, presentationAnchor: window)
                Analytics.track(
                    event: Click(
                        id: Identifiers.Screens.SignIn.submitButton,
                        type: .button,
                        parentId: Identifiers.Screens.SignUp.signupPage,
                        name: "Log in"
                    ))
                isSigningUp = true;
                onUserExists()
            } catch let error as AuthError {
                print(error)
                if error.errorDescription.contains("ACCOUNT_EXISTS_ERROR") {
                    withAnimation { hasError = true }
                    errorMessage = "Account Already Exists"
                }
            }
        }
    }

}

// MARK: - Subviews

struct SignInButton: View {
    var icon: Image
    var text: String
    var action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack {
                icon
                    .foregroundColor(.white)
                Text(text)
                    .foregroundColor(.white)
                    .fontWeight(.semibold)
                    .frame(maxWidth: .infinity)
            }
            .padding()
            .background(Color.white.opacity(0.2))
            .overlay(
                RoundedRectangle(cornerRadius: 30)
                    .stroke(Color.white, lineWidth: 2)
            )
            .cornerRadius(30)
        }
    }
}

struct SignInOptionsView: View {
    var onEmailSignup: () -> Void
    var onProviderSignIn: (AuthProvider) -> Void
    @State private var isEmailSignupPresented = false

    var body: some View {
        VStack(spacing: 16) {
            SignInButton(
                icon: Image("GoogleLogo"),
                text: "Continue with Google",
                action: { onProviderSignIn(.google) }
            )
            SignInButton(
                icon: Image("FacebookLogo"),
                text: "Continue with Facebook",
                action: { onProviderSignIn(.facebook) }
            )
            SignInButton(
                icon: Image(systemName: "applelogo"),
                text: "Continue with Apple",
                action: { onProviderSignIn(.apple) }
            )

            SignInButton(
                icon: Image(systemName: "envelope.fill"),
                text: "Continue with Email",
                action: handleEmailSignup
            )
            .navigationDestination(
                isPresented: $isEmailSignupPresented,
                destination: {
                    EmailSignupScreen()
                }
            )
        }
        .padding(.vertical, 8)

    }

    private func handleEmailSignup() {
        Analytics.track(
            event: Click(
                id: Identifiers.Screens.SignUp.emailSignUpButton,
                type: .button,
                parentId: Identifiers.Screens.SignUp.signupPage,
                name: "Continue with Email"
            ))

        isEmailSignupPresented = true
    }
}

struct SignupDisclaimerTextView: View {
    var body: some View {
        Text(makeDisclaimerString())
            .typography(.caption)
            .foregroundColor(.white)
            .multilineTextAlignment(.center)
    }

    private func makeDisclaimerString() -> AttributedString {
        var attributedString = AttributedString(
            "You're one step away from extraordinary growth in your life. Unsubscribe anytime. By registering, you agree to our terms of use and privacy policy."
        )
        if let termsRange = attributedString.range(of: "terms of use") {
            attributedString[termsRange].link = URL(
                string: "https://www.growthday.com/terms")
            attributedString[termsRange].foregroundColor = .blue
        }
        if let privacyRange = attributedString.range(of: "privacy policy") {
            attributedString[privacyRange].link = URL(
                string: "https://www.growthday.com/privacy")
            attributedString[privacyRange].foregroundColor = .blue
        }
        return attributedString
    }
}

#Preview {
    NavigationStack {
        SignUpScreen().environment(AuthSessionModel())
    }
}
