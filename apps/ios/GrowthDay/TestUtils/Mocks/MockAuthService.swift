import Foundation
import Amplify

public final class MockAuthService: AuthCategoryBehavior {
    
    struct MockAuthUser: AuthUser {
        var username: String
        var userId: String
    }

    struct MockAuthSession: AuthSession {
        let isSignedIn: Bool
    }
    
    struct MockAuthDevice: AuthDevice {
        var id: String
        var name: String
    }
    
    struct MockSignOutResult: AuthSignOutResult {}

    enum MockAuthError: Error {
        case runtimeError(String)
    }
    
    public func signUp(username: String, password: String?, options: AuthSignUpRequest.Options?) async throws -> AuthSignUpResult {
        if (username == MockSuccessCreds.email) {
            return AuthSignUpResult(.done, userID: "mockUserID")
        }
        return AuthSignUpResult(.confirmUser(nil, nil, nil))
    }
    
    public func confirmSignUp(for username: String, confirmationCode: String, options: AuthConfirmSignUpRequest.Options?) async throws -> AuthSignUpResult {
        return AuthSignUpResult(.done)
    }
    
    public func resendSignUpCode(for username: String, options: AuthResendSignUpCodeRequest.Options?) async throws -> AuthCodeDeliveryDetails {
        return AuthCodeDeliveryDetails(destination: .email(nil))
    }
    
    public func signIn(username: String?, password: String?, options: AuthSignInRequest.Options?) async throws -> AuthSignInResult {
        if (username == MockSuccessCreds.email) {
            return AuthSignInResult(nextStep: .done)
        }
        return AuthSignInResult(nextStep: .confirmSignUp(nil))
    }
    
    public func signInWithWebUI(presentationAnchor: AuthUIPresentationAnchor?, options: AuthWebUISignInRequest.Options?) async throws -> AuthSignInResult {
        return AuthSignInResult(nextStep: .done)
    }
    
    public func signInWithWebUI(for authProvider: AuthProvider, presentationAnchor: AuthUIPresentationAnchor?, options: AuthWebUISignInRequest.Options?) async throws -> AuthSignInResult {
        return AuthSignInResult(nextStep: AuthSignInStep.confirmSignUp(nil))
    }
    
    public func confirmSignIn(challengeResponse: String, options: AuthConfirmSignInRequest.Options?) async throws -> AuthSignInResult {
        return AuthSignInResult(nextStep: .done)
    }
    
    public func signOut(options: AuthSignOutRequest.Options?) async -> AuthSignOutResult {
        return MockSignOutResult()
    }
    
    public func deleteUser() async throws {
        print("delete user")
    }
    
    public func fetchAuthSession(options: AuthFetchSessionRequest.Options?) async throws -> AuthSession {
        if (ProcessInfo.processInfo.environment["--isSignedIn"] == "1") {
            return MockAuthSession(isSignedIn: true)
        }
        return MockAuthSession(isSignedIn: false)
    }
    
    public func resetPassword(for username: String, options: AuthResetPasswordRequest.Options?) async throws -> AuthResetPasswordResult {
        return AuthResetPasswordResult(isPasswordReset: true, nextStep: .done)
    }
    
    public func confirmResetPassword(for username: String, with newPassword: String, confirmationCode: String, options: AuthConfirmResetPasswordRequest.Options?) async throws {
        print("confirmResetPassword")
    }
    
    public func setUpTOTP() async throws -> TOTPSetupDetails {
        return TOTPSetupDetails(sharedSecret: "test", username: "test")
    }
    
    public func verifyTOTPSetup(code: String, options: VerifyTOTPSetupRequest.Options?) async throws {
        print("verifyTOTPSetup")
    }
    
    public func getCurrentUser() async throws -> AuthUser {
        return MockAuthUser(username: MockSuccessCreds.email, userId: "testUserId")
    }
    
    public func fetchUserAttributes(options: AuthFetchUserAttributesRequest.Options?) async throws -> [AuthUserAttribute] {
        return [
            AuthUserAttribute(.custom("test"), value: "test")
        ]
    }
    
    public func update(userAttribute: AuthUserAttribute, options: AuthUpdateUserAttributeRequest.Options?) async throws -> AuthUpdateAttributeResult {
        return AuthUpdateAttributeResult(isUpdated: true, nextStep: .done)
    }
    
    public func update(userAttributes: [AuthUserAttribute], options: AuthUpdateUserAttributesRequest.Options?) async throws -> [AuthUserAttributeKey : AuthUpdateAttributeResult] {
        return [
            AuthUserAttributeKey.custom("test"): AuthUpdateAttributeResult(isUpdated: true, nextStep: .done)
        ]
    }
    
    public func resendConfirmationCode(forUserAttributeKey userAttributeKey: AuthUserAttributeKey, options: AuthAttributeResendConfirmationCodeRequest.Options?) async throws -> AuthCodeDeliveryDetails {
        return AuthCodeDeliveryDetails(destination: .email("test"))
    }
    
    public func sendVerificationCode(forUserAttributeKey userAttributeKey: AuthUserAttributeKey, options: AuthSendUserAttributeVerificationCodeRequest.Options?) async throws -> AuthCodeDeliveryDetails {
        return AuthCodeDeliveryDetails(destination: .email("test"))
    }
    
    public func confirm(userAttribute: AuthUserAttributeKey, confirmationCode: String, options: AuthConfirmUserAttributeRequest.Options?) async throws {
        print("confirm")
    }
    
    public func update(oldPassword: String, to newPassword: String, options: AuthChangePasswordRequest.Options?) async throws {
        print("update password")
    }
    
    public func fetchDevices(options: AuthFetchDevicesRequest.Options?) async throws -> [AuthDevice] {
        return [
            MockAuthDevice(id: "test", name: "test device")
        ]
    }
    
    public func forgetDevice(_ device: AuthDevice?, options: AuthForgetDeviceRequest.Options?) async throws {
        print("forget device")
    }
    
    public func rememberDevice(options: AuthRememberDeviceRequest.Options?) async throws {
        print("remember device")
    }
}
