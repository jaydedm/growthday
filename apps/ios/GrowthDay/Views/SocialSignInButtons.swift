import SwiftUI
import Amplify

struct SocialSignInButtons: View {
    @Environment(AuthSessionModel.self) private var authSession
    @State private var hasError = false
    @State private var errorMessage = ""

    /// Handles the social sign-in process for the given auth provider.
    /// - Parameter authProvider: The authentication provider (e.g., Google, Facebook).
    func handle(authProvider: AuthProvider) {
        let providerName = String(describing: authProvider).capitalized
        Analytics.track(event: Click(
            id: Identifiers.Screens.SignIn.googleSignInButton,
            type: .button,
            name: "Continue with \(providerName)"
        ))
        
        // Find the key window for presenting the authentication UI
        guard let window = UIApplication.shared.connectedScenes
            .compactMap({ $0 as? UIWindowScene })
            .flatMap({ $0.windows })
            .first(where: { $0.isKeyWindow }) else {
            print("Unable to find the key window.")
            return
        }

        Task {
            do {
                // Perform social sign-in
                try await authSession.socialSignIn(authProvider: authProvider, presentationAnchor: window)
                Analytics.track(event: Click(
                    id: Identifiers.Screens.SignIn.submitButton,
                    type: .button,
                    name: "Log in"
                ))
            } catch let error as AuthError {
                print(error)
                if error.errorDescription.contains("ACCOUNT_EXISTS_ERROR") {
                    withAnimation { hasError = true }
                    errorMessage = "Account Already Exists"
                }
            }
        }
    }

    var body: some View {
        VStack(spacing: 16) {
            TextDivider(text: "Or")

            // Google Sign-In Button
            Button(action: {
                handle(authProvider: .google)
            }) {
                HStack {
                    SwiftUI.Image("GoogleLogo")
                        .resizable()
                        .frame(width: 20, height: 20)
                        .padding(.trailing, 12)
                    Text("Continue With Google")
                }
            }
            .buttonStyle(.secondary)

            // Facebook Sign-In Button
            Button(action: {
                handle(authProvider: .facebook)
            }) {
                HStack {
                    SwiftUI.Image("FacebookLogo")
                        .resizable()
                        .frame(width: 20, height: 20)
                        .padding(.trailing, 12)
                    Text("Continue With Facebook")
                }
            }
            .buttonStyle(.secondary)

            if hasError {
                Text(errorMessage)
                    .typography(.bodySmall)
                    .foregroundStyle(.red)
                    .padding()
                    .frame(maxWidth: .infinity, alignment: .center)
            }
        }
        .padding()
    }
}

#Preview {
    SocialSignInButtons()
        .environment(AuthSessionModel())
}
