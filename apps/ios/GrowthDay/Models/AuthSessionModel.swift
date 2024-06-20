import Foundation
import Amplify
import AWSCognitoAuthPlugin

@Observable class AuthSessionModel {
    private var authService: AuthCategoryBehavior {
        return TestingHelper.isTesting ? MockAuthService() : Amplify.Auth
    }
    var authStatus: authStatusEnum = .initializing
    var user: AuthUser?


    init() {
        Task {
            let session = try await authService.fetchAuthSession(options: nil)
            if (session.isSignedIn) {
                let user = try await authService.getCurrentUser()
                authStatus = .signedIn
                self.user = user
            } else { authStatus = .signedOut }
        }
    }

    func signIn(email: String, password: String) async throws -> () {
        let option = AWSAuthSignInOptions(authFlowType: .userPassword)

        let signInResult = try await authService.signIn(
            username: email,
            password: password,
            options: AuthSignInRequest.Options(pluginOptions: option)
        )

        if signInResult.isSignedIn {
            let user = try await authService.getCurrentUser()
            authStatus = .signedIn
            self.user = user
        }
    }


    func socialSignIn(authProvider: AuthProvider, presentationAnchor: AuthUIPresentationAnchor? = nil) async throws -> () {
        let signInResult = try await Amplify.Auth.signInWithWebUI(for: authProvider, presentationAnchor: presentationAnchor, options: .preferPrivateSession())
        if signInResult.isSignedIn {
            let user = try await authService.getCurrentUser()
            authStatus = .signedIn
            self.user = user
        }
    }

    func signUp(email: String, password: String) async throws -> () {
        let options = AuthSignUpRequest.Options(
            userAttributes: [
                AuthUserAttribute(AuthUserAttributeKey(rawValue: "email"), value: email)
            ],
            pluginOptions: AWSAuthSignUpOptions(
                validationData: nil,
                metadata: ["bypassCaptcha" : "true"]
            )
        )

        let signUpResult = try await authService.signUp(
            username: email,
            password: password,
            options: options
        )

        if (signUpResult.isSignUpComplete) {
            try await signIn(email: email, password: password)
        }
    }

    func resetPassword(email: String) async throws {
        _ = try await Amplify.Auth.resetPassword(for: email)
    }

    func confirmResetPassword(
        username: String,
        newPassword: String,
        confirmationCode: String
    ) async throws {
        try await Amplify.Auth.confirmResetPassword(
            for: username,
            with: newPassword,
            confirmationCode: confirmationCode
        )
    }

    func signOut() async -> () {
        _ = await authService.signOut(options: nil)
        authStatus = .signedOut
        user = nil
    }

    static func getCurrentUser() async -> AuthUser? {
        do {
            return try await Amplify.Auth.getCurrentUser()
        } catch {
            print("Error fetching user: \(error)")
            return nil
        }
    }
}

enum authStatusEnum {
    case initializing
    case signedOut
    case signedIn
}
