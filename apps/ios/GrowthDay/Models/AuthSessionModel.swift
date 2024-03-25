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
    
    func resetPassword(email: String) async {
        do {
            let resetResult = try await Amplify.Auth.resetPassword(for: email)
            switch resetResult.nextStep {
                case .confirmResetPasswordWithCode(let deliveryDetails, let info):
                    print("Confirm reset password with code send to - \(deliveryDetails) \(String(describing: info))")
                case .done:
                    print("Reset completed")
            }
        } catch let error as AuthError {
            print("Reset password failed with error \(error)")
        } catch {
            print("Unexpected error: \(error)")
        }
    }
    
    func confirmResetPassword(
        username: String,
        newPassword: String,
        confirmationCode: String
    ) async {
        do {
            try await Amplify.Auth.confirmResetPassword(
                for: username,
                with: newPassword,
                confirmationCode: confirmationCode
            )
            print("Password reset confirmed")
        } catch let error as AuthError {
            print("Reset password failed with error \(error)")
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
