import XCTest

final class SignInUITests: XCTestCase {
    private var app: XCUIApplication!
    private var tattle = Tattle.instance

    // Before
    override func setUpWithError() throws {
        app = XCUIApplication()
        app.launchArguments = ["--ui-testing"]
    }

    // After
    override func tearDownWithError() throws {
        app.terminate()
        app = nil
        tattle.clearTales()
    }
    
    func testSignInSuccess() throws {
        // Arrange
        app.launch()
        let signInNavLink = app.buttons[Identifiers.Screens.Welcome.SignInButton]
        let signInEmailField = app.textFields[Identifiers.Screens.SignIn.emailField]
        let signInPasswordField = app.secureTextFields[Identifiers.Screens.SignIn.passwordField]
        let signInSubmitButton = app.buttons[Identifiers.Screens.SignIn.submitButton]
        
        // Act
        signInNavLink.tap()
        signInEmailField.tap()
        signInEmailField.typeText(MockSuccessCreds.email)
        signInPasswordField.tap()
        signInPasswordField.typeText(MockSuccessCreds.password)
        signInSubmitButton.tap()
        
        // Assert
        let userIdText = app.staticTexts[Identifiers.Screens.Dashboard.userIdText]
        XCTAssert(userIdText.exists, "On sign-in success, user should be taken to dashboard")
    }
    
    func testSignInFailure() throws {
        // Arrange
        app.launch()
        let signInNavLink = app.buttons[Identifiers.Screens.Welcome.SignInButton]
        let signInEmailField = app.textFields[Identifiers.Screens.SignIn.emailField]
        let signInPasswordField = app.secureTextFields[Identifiers.Screens.SignIn.passwordField]
        let signInSubmitButton = app.buttons[Identifiers.Screens.SignIn.submitButton]
        
        // Act
        signInNavLink.tap()
        signInEmailField.tap()
        signInEmailField.typeText("invalid@email.com")
        signInPasswordField.tap()
        signInPasswordField.typeText("badPassword")
        signInSubmitButton.tap()
        
        // Assert
        let userIdText = app.staticTexts[Identifiers.Screens.Dashboard.userIdText]
        XCTAssertFalse(userIdText.exists)
        XCTAssert(signInEmailField.exists)
        XCTAssert(signInPasswordField.exists, "On sign-in failure, user should remain on sign in screen")
    }
    
    func testSignOut() throws {
        // Arrange
        app.launchEnvironment = ["--isSignedIn": "1"]
        app.launch()
        let signOutButton = app.buttons[Identifiers.Screens.Dashboard.signOutButton]
        let signUpNavLink = app.buttons[Identifiers.Screens.Welcome.PickPlanButton]
        let signInNavLink = app.buttons[Identifiers.Screens.Welcome.SignInButton]
        
        // Act
        signOutButton.tap()
        
        // Assert
        XCTAssert(signUpNavLink.exists)
        XCTAssert(signInNavLink.exists, "On sign-out, user should be taken to landing page")
    }
}
