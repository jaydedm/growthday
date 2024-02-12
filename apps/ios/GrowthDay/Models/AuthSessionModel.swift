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
            try Amplify.add(plugin: AWSCognitoAuthPlugin())
            try Amplify.configure()
            let session = try await authService.fetchAuthSession(options: nil)
            if (session.isSignedIn) {
                let user = try await authService.getCurrentUser()
                authStatus = .signedIn
                userId = user.userId
            } else { authStatus = .signedOut }
        }
    }
    
    func signIn(email: String, password: String) async -> () {
        do {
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
        } catch {}
    }
    
    func signUp(email: String, password: String) async -> () {
        do {
            let signUpResult = try await authService.signUp(
                username: email,
                password: password,
                options: nil
            )
            if (signUpResult.isSignUpComplete) {
                await signIn(email: email, password: password)
            } else {}
        } catch {
            print("Unexpected error: \(error)")
        }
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
