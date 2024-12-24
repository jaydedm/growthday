import AWSCognitoAuthPlugin
import Amplify
import Foundation
import JWTDecode
import SwiftUI

@Observable
class AuthSessionModel {
    private var authService: AuthCategoryBehavior {
        return TestingHelper.isTesting ? MockAuthService() : Amplify.Auth
    }
    var authStatus: AuthStatus = .initializing
    var user: User? = nil
    var authUser: AuthUser? = nil

    func onAppear() async {
        self.user = User()

        Task {
            do {
                let session = try await authService.fetchAuthSession(options: nil)
                
                    if session.isSignedIn {
                        let _ = try await authService.getCurrentUser()
                        await populateUserAttributes()
                        withAnimation { authStatus = .signedIn }
                    } else {
                        withAnimation { authStatus = .signedOut }
                    }
            } catch {
                print("Failed to fetch session: \(error)")
                withAnimation { authStatus = .signedOut }
            }
        }
    }

    @MainActor
    func signIn(email: String, password: String) async throws {
        let options = AWSAuthSignInOptions(
            authFlowType: .userPassword
        )
        let optionsWithMetadata = AWSAuthSignInOptions(
            metadata: [
                "password": password,
            ],
            authFlowType: .userPassword
        )
        
        do {
            let signInResult = try await authService.signIn(
                username: email,
                password: password,
                options: AuthSignInRequest.Options(pluginOptions: options)
            )
            
            if signInResult.isSignedIn {
                await populateUserAttributes()
                withAnimation { authStatus = .signedIn }
            }
        } catch let error as AuthError {
            if error.errorDescription.contains("PASSWORD_MIGRATION_REQUIRED") {
                let signInResult = try await authService.signIn(
                    username: email,
                    password: password,
                    options: AuthSignInRequest.Options(pluginOptions: optionsWithMetadata)
                )
                
                if signInResult.isSignedIn {
                    await populateUserAttributes()
                    withAnimation { authStatus = .signedIn }
                }
            } else {
                throw AuthError(errorDescription: "Incorrect Username or Password", error: error)
            }
        }
    }

    @MainActor
    func populateUserAttributes() async {
        do {
            let attributes = try await fetchAttributes()
            user?.populate(with: attributes)
            user?.groups = await fetchUserGroups()
        } catch {
            print("Error populating user attributes: \(error)")
        }
    }

    /// Fetches user groups based on the current session's access token.
    private func fetchUserGroups() async -> [UserGroup] {
        do {
            guard
                let session = try await authService.fetchAuthSession(
                    options: nil) as? AWSAuthCognitoSession,
                let accessToken = try? session.getCognitoTokens().get()
                    .accessToken,
                let decodedToken = try? decode(jwt: accessToken),
                let groupsArray = decodedToken["cognito:groups"].array
            else {
                return []
            }
            return groupsArray.compactMap { UserGroup(rawValue: $0) }
        } catch {
            print("Error fetching user groups: \(error.localizedDescription)")
            return []
        }
    }

    private func fetchAttributes() async throws -> [AuthUserAttribute] {
        return try await authService.fetchUserAttributes(options: nil)
    }

    /// Updates the specified user attribute.
    @MainActor
    func updateAttribute(attributeName: AuthUserAttributeKey, value: String)
        async
    {
        do {
            let updateResult = try await authService.update(
                userAttribute: AuthUserAttribute(attributeName, value: value),
                options: nil
            )

            switch updateResult.nextStep {
            case .confirmAttributeWithCode(let deliveryDetails, let info):
                print(
                    "Confirm the attribute with details sent to - \(deliveryDetails) \(String(describing: info))"
                )
            case .done:
                user?.update(attributeName: attributeName, value: value)
                print("Attribute update completed.")
            }
        } catch {
            print("Error updating attribute: \(error)")
        }
    }

    @MainActor
    func completeProfile(
        firstName: String,
        lastName: String,
        phoneNumber: String
    ) async {
        // Call the completProfile appSync handler
        let _ = await GrowthDayAPI.mutate(
            request:
                .completeProfile(
                    familyName: lastName,
                    givenName: firstName,
                    phoneNumber: phoneNumber
                )
        )
    }

    @MainActor
    func socialSignIn(
        authProvider: AuthProvider,
        presentationAnchor: AuthUIPresentationAnchor? = nil
    ) async throws {
        let signInResult = try await Amplify.Auth.signInWithWebUI(
            for: authProvider, presentationAnchor: presentationAnchor,
            options: .preferPrivateSession())
        if signInResult.isSignedIn {
            await populateUserAttributes()
            withAnimation { authStatus = .signedIn }
        }
    }

    @MainActor
    func signUp(email: String, password: String) async throws {
        let options = AuthSignUpRequest.Options(
            userAttributes: [
                AuthUserAttribute(
                    AuthUserAttributeKey(rawValue: "email"), value: email)
            ],
            pluginOptions: AWSAuthSignUpOptions(
                validationData: nil,
                metadata: ["bypassCaptcha": "true"]
            )
        )

        let signUpResult = try await authService.signUp(
            username: email,
            password: password,
            options: options
        )

        if signUpResult.isSignUpComplete {
            // Set the User's uuid to the Cognito generated UUID, since this is a new user in 3.0
            if let uuid = signUpResult.userID {
                await updateAttribute(
                    attributeName: .custom("uuid"), value: uuid)
            }
            try await signIn(email: email, password: password)
        }
    }

    @MainActor
    func resetPassword(email: String) async throws {
        _ = try await Amplify.Auth.resetPassword(for: email)
    }

    @MainActor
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

    @MainActor
    func signOut() async {
        _ = await authService.signOut(options: nil)
        withAnimation { authStatus = .signedOut }
        self.user?.email = nil
        self.user?.userId = nil
    }

    @MainActor
    static func getCurrentUser() async -> AuthUser? {
        do {
            return try await Amplify.Auth.getCurrentUser()
        } catch {
            print("Error fetching user: \(error)")
            return nil
        }
    }
}

enum AuthStatus {
    case initializing
    case signedOut
    case signedIn
}

@Observable
class User {
    var userId: String?
    var firstName: String?
    var lastName: String?
    var email: String?
    var phoneNumber: String?
    var zipcode: String?
    var timezone: String?
    var profileCompleted: Bool = false
    var groups: [UserGroup] = []

    /// Populates user properties with fetched attributes.
    func populate(with attributes: [AuthUserAttribute]) {
        self.userId =
            attributes.first(where: { $0.key == .custom("uuid") })?.value
        self.firstName =
            attributes.first(where: { $0.key == .givenName })?.value
        self.lastName =
            attributes.first(where: { $0.key == .familyName })?.value
        self.profileCompleted =
            attributes.first(where: { $0.key == .custom("profile_completed") })?
            .value == "true"
        self.email = attributes.first(where: { $0.key == .email })?.value
        self.phoneNumber =
            attributes.first(where: { $0.key == .phoneNumber })?.value
        self.zipcode = attributes.first(where: { $0.key == .address })?.value
        self.timezone = attributes.first(where: { $0.key == .zoneInfo })?.value
    }

    /// Updates the specified attribute for the user.
    func update(attributeName: AuthUserAttributeKey, value: String) {
        switch attributeName {
        case .email:
            email = value
        case .phoneNumber:
            phoneNumber = value
        case .zoneInfo:
            timezone = value
        case .custom(let key):
            if key == "profile_completed" {
                profileCompleted = Bool(value) ?? false
            }
        default:
            print("Unhandled attribute key: \(attributeName)")
        }
    }

    func isInGroup(_ group: UserGroup) -> Bool {
        return groups.contains(group)
    }
}

enum UserGroup: String {
    case admin, content, dev
}
