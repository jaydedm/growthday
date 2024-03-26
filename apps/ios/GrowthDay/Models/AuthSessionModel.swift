import Foundation
import Amplify
import AWSCognitoAuthPlugin

@Observable class AuthSessionModel {
    private var authService: AuthCategoryBehavior {
        return TestingHelper.isTesting ? MockAuthService() : Amplify.Auth
    }
    var authStatus: authStatusEnum = .initializing
    var userId: String?

    
    init() {
        Task {
            let session = try await authService.fetchAuthSession(options: nil)
            if (session.isSignedIn) {
                let user = try await authService.getCurrentUser()
                authStatus = .signedIn
                userId = user.userId
            } else { authStatus = .signedOut }
        }
    }
    
    func signIn(email: String, password: String) async throws -> () {
        let signInResult = try await authService.signIn(
            username: email,
            password: password,
            options: nil
        )

        if signInResult.isSignedIn {
            let user = try await authService.getCurrentUser()
            authStatus = .signedIn
            userId = user.userId
        }
    }
    
    func signUp(email: String, password: String) async throws -> () {
        let signUpResult = try await authService.signUp(
            username: email,
            password: password,
            options: nil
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
        userId = nil
    }
}

enum authStatusEnum {
    case initializing
    case signedOut
    case signedIn
}
