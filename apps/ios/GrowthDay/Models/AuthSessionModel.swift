import Foundation
import Amplify
import AWSCognitoAuthPlugin

@Observable class AuthSessionModel {
    private var authService: AuthCategoryBehavior {
        return TestingHelper.isTesting ? MockAuthService() : Amplify.Auth
    }
    var authStatus: authStatusEnum = .initializing
    var user: User? = nil


    init() {
        self.user = User()
        
        Task {
            let session = try await authService.fetchAuthSession(options: nil)
            if (session.isSignedIn) {
                let user = try await authService.getCurrentUser()
                authStatus = .signedIn
                self.user?.userId = await fetchUUID()
                self.user?.email = await fetchEmail()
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
            let userId = await fetchUUID()
            let email = await fetchEmail()
            
            if let email, let userId {
                authStatus = .signedIn
                self.user?.userId = userId
                self.user?.email = email
            }
        }
    }
    
    func fetchUUID() async -> String? {
        do {
            // Fetch user attributes
            let attributesResult = try await fetchAttributes()
            
            // Extract the uuid attribute
            if let uuidAttribute = attributesResult.first(where: { $0.key == .custom("uuid") }) {
                return uuidAttribute.value
            }
        } catch {
            print("Error fetching attributes: \(error)")
        }
        
        return nil
    }
    
    func fetchEmail() async -> String? {
        do {
            let attributesResult = try await fetchAttributes()

            if let uuidAttribute = attributesResult.first(where: { $0.key == .email }) {
                return uuidAttribute.value
            }
        } catch {
            print("Error fetching attributes: \(error)")
        }
        
        return nil
    }

    func fetchAttributes() async throws -> [AuthUserAttribute] {
        do {
            return try await Amplify.Auth.fetchUserAttributes()
        } catch let error as AuthError {
            print("Fetching user attributes failed with AuthError: \(error)")
            throw error
        } catch {
            print("Fetching user attributes failed with unexpected error: \(error)")
            throw error
        }
    }
    
    func updateAttribute(attributeName: AuthUserAttributeKey, value: String) async {
        do {
            let updateResult = try await Amplify.Auth.update(
                userAttribute: AuthUserAttribute(attributeName, value: value)
            )
            
            switch updateResult.nextStep {
            case .confirmAttributeWithCode(let deliveryDetails, let info):
                print("Confirm the attribute with details sent to - \(deliveryDetails) \(String(describing: info))")
            case .done:
                if attributeName == .email {
                    user?.email = value
                }
                print("Update completed")
            }
        } catch let error as AuthError {
            print("Update attribute failed with error \(error)")
        } catch {
            print("Unexpected error: \(error)")
        }
    }
    
    func socialSignIn(authProvider: AuthProvider, presentationAnchor: AuthUIPresentationAnchor? = nil) async throws -> () {
        let signInResult = try await Amplify.Auth.signInWithWebUI(for: authProvider, presentationAnchor: presentationAnchor, options: .preferPrivateSession())
        if signInResult.isSignedIn {
            if let userId = await fetchUUID() {
                authStatus = .signedIn
                self.user?.userId = userId
            }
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
            // Set the User's uuid to the Cognito generated UUID, since this is a new user in 3.0
            if let uuid = signUpResult.userID {
                await updateAttribute(attributeName: .custom("uuid"), value: uuid)
            }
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
        self.user?.email = nil
        self.user?.userId = nil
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

class User {
    var userId: String? = nil
    var email: String? = nil
}
