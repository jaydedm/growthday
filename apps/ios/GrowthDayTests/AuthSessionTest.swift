import XCTest
@testable import GrowthDay

final class AuthSessionTest: XCTestCase {
    
    func testInitialization() {
        let authSession = AuthSessionModel()
        XCTAssertEqual(authSession.authStatus, .initializing, "Initial user status should be 'initializing'")
        XCTAssertNil(authSession.user?.userId, "Initial user ID should be nil")
    }

    func testSignInSuccess() async {
        // Arrange
        let authSession = AuthSessionModel()
        await authSession.signOut()
        
        // Act
        do {
            try await authSession.signIn(email: MockSuccessCreds.email, password: MockSuccessCreds.password)
        } catch {}
        
        // Assert
        XCTAssertEqual(authSession.authStatus, .signedIn, "User status should be 'signedIn' after successful sign-in")
        XCTAssertNotNil(authSession.user?.userId, "User ID should not be nil after successful sign-in")
    }

    func testSignInFailure() async {
        // Arrange
        let authSession = AuthSessionModel()
        await authSession.signOut()
        
        // Act
        do {
            try await authSession.signIn(email: "bad@test.com", password: "short")
        } catch {}
        
        // Assert
        XCTAssertEqual(authSession.authStatus, .signedOut, "User status should remain 'signedOut' after failed sign-in")
        XCTAssertNil(authSession.user?.userId, "User ID should be nil after failed sign-in")
    }
    
    func testSignUpSuccess() async {
        // Arrange
        let authSession = AuthSessionModel()
        await authSession.signOut()
        
        // Act
        do {
            try await authSession.signUp(email: MockSuccessCreds.email, password: MockSuccessCreds.password)
        } catch {}
        
        // Assert
        XCTAssertEqual(authSession.authStatus, .signedIn, "User status should be 'signedIn' after successful sign-up")
        XCTAssertNotNil(authSession.user?.userId, "User ID should not be nil after successful sign-up")
    }
    
    func testSignUpFailure() async {
        // Arrange
        let authSession = AuthSessionModel()
        await authSession.signOut()
        
        // Act
        do {
            try await authSession.signUp(email: "bad@test.com", password: "short")
        } catch {}
        
        // Assert
        XCTAssertEqual(authSession.authStatus, .signedOut, "User status should be 'signedOut' after failed sign-up")
        XCTAssertNil(authSession.user?.userId, "User ID should be nil after failed sign-up")
    }
    
    func testSignOut() async {
        // Arrange
        let authSession = AuthSessionModel()
        await authSession.signOut()
    
        // Act
        do {
            try await authSession.signIn(email: MockSuccessCreds.email, password: MockSuccessCreds.password)
            await authSession.signOut()
        } catch {}
        
        // Assert
        XCTAssertEqual(authSession.authStatus, .signedOut, "User status should be 'signedOut' after sign-out")
        XCTAssertNil(authSession.user?.userId, "User ID should be nil after sign-out")
    }
}
