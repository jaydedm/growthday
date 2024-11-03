import Foundation
import Amplify
import AWSCognitoAuthPlugin
import JWTDecode

@Observable
class AuthSessionModel {
    private var authService: AuthCategoryBehavior {
        return TestingHelper.isTesting ? MockAuthService() : Amplify.Auth
    }
    var authStatus: authStatusEnum = .initializing
    var user: User? = nil
    var userProfile: UserProfileViewModel? = nil


    init() {
        self.user = User()

        Task {
            let session = try await authService.fetchAuthSession(options: nil)
            if (session.isSignedIn) {
                let user = try await authService.getCurrentUser()
                authStatus = .signedIn
                await fetchAndPopulateUserAttributes()
                await userProfile!.refetch()
            } else {
                authStatus = .signedOut
            }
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
            authStatus = .signedIn
            await fetchAndPopulateUserAttributes()
            await identifyUser()
        }
    }

    private func fetchAndPopulateUserAttributes() async {
        do {
            let attributes = try await fetchAttributes()

            // Populate User object with fetched attributes
            self.user?.userId = await fetchUUID(from: attributes)
            self.user?.email = await fetchEmail(from: attributes)
            self.user?.phoneNumber = await fetchPhoneNumber(from: attributes)
            self.user?.zipcode = await fetchZipcode(from: attributes)
            self.user?.timezone = await fetchTimezone(from: attributes)
            self.user?.groups = await fetchGroups()
        } catch {
            print("Error fetching and populating user attributes: \(error)")
        }
    }
  
    func fetchGroups() async -> [UserGroup] {
      var groups = [UserGroup?]()
      do {
        let session = try await authService.fetchAuthSession(options: nil) as! AWSAuthCognitoSession
        let accessToken = try session.getCognitoTokens().get().accessToken
          let decodedAccessToken = try decode(jwt: accessToken)
          if let groupsArray = decodedAccessToken["cognito:groups"].array {
              groups = groupsArray.map { UserGroup(rawValue: $0) }
        }
      } catch {
        print("Error fetching user groups: \(error.localizedDescription)")
      }
        return groups.compactMap { $0 }
    }

    func fetchUUID(from attributes: [AuthUserAttribute]? = nil) async -> String? {
        return attributes?.first(where: { $0.key == .custom("uuid") })?.value
    }

    func fetchEmail(from attributes: [AuthUserAttribute]? = nil) async -> String? {
        return attributes?.first(where: { $0.key == .email })?.value
    }

    func fetchPhoneNumber(from attributes: [AuthUserAttribute]? = nil) async -> String? {
        return attributes?.first(where: { $0.key == .phoneNumber })?.value
    }

    func fetchZipcode(from attributes: [AuthUserAttribute]? = nil) async -> String? {
        if let addressString = attributes?.first(where: { $0.key == .address })?.value,
           let data = addressString.data(using: .utf8),
           let addressDict = try? JSONSerialization.jsonObject(with: data) as? [String: Any] {
            return addressDict["zipcode"] as? String
        }
        return nil
    }

    func fetchTimezone(from attributes: [AuthUserAttribute]? = nil) async -> String? {
        return attributes?.first(where: { $0.key == .zoneInfo })?.value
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
                // Update the corresponding property of the user object based on the attribute name
                switch attributeName {
                case .email:
                    user?.email = value
                case .phoneNumber:
                    user?.phoneNumber = value
                case .zoneInfo:
                    user?.timezone = value
                case .address:
                    if let data = value.data(using: .utf8),
                       let addressDict = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
                       let zipcode = addressDict["zipcode"] as? String {
                        user?.zipcode = zipcode
                    }
                default:
                    print("Unhandled attribute key: \(attributeName)")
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
            authStatus = .signedIn
            await fetchAndPopulateUserAttributes()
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
    
    func identifyUser() async {
        if let user,
            let userId = user.userId,
            authStatus == .signedIn {
            await RevenueCatService.signIn(userId)
            StatsigService.identify(user)
            DatadogService.identify(user)
            Analytics.identify(userId: userId)
            BrazeService.Identify(user)

        }
    }
}

enum authStatusEnum {
    case initializing
    case signedOut
    case signedIn
}

@Observable
class User {
    var userId: String? = nil
    var email: String? = nil
    var phoneNumber: String? = nil
    var zipcode: String? = nil
    var timezone: String? = nil
    var groups: [UserGroup] = []
    
    func isInGroup(_ group: UserGroup) -> Bool {
        return groups.contains(group)
    }
}

enum UserGroup: String {
    case admin
    case content
    case dev
}
