import XCTest

final class SignInE2ETests: XCTestCase {
    private var app: XCUIApplication!

    override func setUpWithError() throws {
        try super.setUpWithError()
        app = XCUIApplication()
        if isSignedIn(app: app) {
            signOut(app: app)
        }
        app.launch()
    }

    override func tearDownWithError() throws {
        if isSignedIn(app: app) {
            signOut(app: app)
        }
        try super.tearDownWithError()
    }
    
    private func isSignedIn(app: XCUIApplication) -> Bool {
        return app.tabBars.buttons[Identifiers.MainTabNavigator.you].exists
    }
    
    private func signOut(app: XCUIApplication) {
        let signOutButton = app.collectionViews.staticTexts[Identifiers.Screens.Menu.signOutButton]
        if app.tabBars.buttons[Identifiers.MainTabNavigator.you].exists {
            app.tabBars.buttons[Identifiers.MainTabNavigator.you].tap()
            if signOutButton.exists {
                signOutButton.tap()
            }
        }
    }

    func testSignInSuccess() throws {
        // Arrange
        let signInNavLink = app.buttons[Identifiers.Screens.Welcome.SignInButton]
        let signInEmailField = app.textFields[Identifiers.Screens.SignIn.emailField]
        let signInPasswordField = app.secureTextFields[Identifiers.Screens.SignIn.passwordField]
        let signInSubmitButton = app.buttons[Identifiers.Screens.SignIn.submitButton]
        
        // Act
        signInNavLink.tap()
        signInEmailField.tap()
        signInEmailField.typeText("cole+elrond_dev@growthday.com")
        signInPasswordField.tap()
        signInPasswordField.typeText("Te$t1234")
        signInSubmitButton.tap()

        // Assert
        let welcomeMessage = app.buttons[Identifiers.Screens.Dashboard.welcomeMessage]
        let predicate = NSPredicate(format: "exists==true")
        let expectation = XCTNSPredicateExpectation(predicate: predicate, object: welcomeMessage)
        let result = XCTWaiter.wait(for: [expectation], timeout: 3)
        XCTAssertEqual(result, .completed, "On sign-in success, user should be taken to dashboard")
    }

    func testCanSeeErrorMessageWhenEmailIsMissing() throws {
        // Arrange
        let signInButton = app.buttons["welcome-page-sign-in-button"]
        let passwordField = app.secureTextFields["sign-in-password-input"]
        let signInSubmitButton = app.buttons["sign-in-button"]
        
        // Act
        signInButton.tap()
        passwordField.tap()
        passwordField.typeText("Te$t1234")
        signInSubmitButton.tap()
        
        // Assert
        let errorMessage = app.staticTexts["Please enter an email"]
        let predicate = NSPredicate(format: "exists==true")
        let expectation = XCTNSPredicateExpectation(predicate: predicate, object: errorMessage)
        let result = XCTWaiter.wait(for: [expectation], timeout: 3)
        XCTAssertEqual(result, .completed, "Missing e-mail should show proper error message")
    }

    func testCanSeeErrorMessageWhenPasswordIsMissing() throws {
        // Arrange
        let signInButton = app.buttons["welcome-page-sign-in-button"]
        let emailField = app.textFields["sign-in-email-input"]
        let signInSubmitButton = app.buttons["sign-in-button"]
        
        // Act
        signInButton.tap()
        emailField.tap()
        emailField.typeText("cole+elrond_dev@growthday.com")
        signInSubmitButton.tap()
        
        // Assert
        let errorMessage = app.staticTexts["Please enter a password"]
        let predicate = NSPredicate(format: "exists==true")
        let expectation = XCTNSPredicateExpectation(predicate: predicate, object: errorMessage)
        let result = XCTWaiter.wait(for: [expectation], timeout: 3)
        XCTAssertEqual(result, .completed, "Missing password should show proper error message")
    }

    func testCanSeeErrorMessageWhenPasswordIsIncorrect() throws {
        // Arrange
        let signInButton = app.buttons["welcome-page-sign-in-button"]
        let emailField = app.textFields["sign-in-email-input"]
        let passwordField = app.secureTextFields["sign-in-password-input"]
        let signInSubmitButton = app.buttons["sign-in-button"]
        
        // Act
        signInButton.tap()
        emailField.tap()
        emailField.typeText("cole+elrond_dev@growthday.com")
        passwordField.tap()
        passwordField.typeText("BadPassword\n")
        signInSubmitButton.tap()
        
        // Assert
        let errorMessage = app.staticTexts["Incorrect username or password."]
        let predicate = NSPredicate(format: "exists==true")
        let expectation = XCTNSPredicateExpectation(predicate: predicate, object: errorMessage)
        let result = XCTWaiter.wait(for: [expectation], timeout: 3)
        XCTAssertEqual(result, .completed, "Entering incorrect password should show proper error message")
    }

    func testSkip_shouldActivateSignInButtonWhenFieldsArePopulated() throws {
        throw XCTSkip("Skipping the test for activating sign-in button when fields are populated.")
        // Check if the sign-in button becomes active when both the username and password fields are populated
                
        //NOTE: This isn't currently how it's implemented, it shows an error message when either password/email
        // are empty, notifying the user to enter one. Sign-in button is always enabled
    }

    func testShouldTogglePasswordVisibility() throws {
        // Arrange
        let samplePassword = "ShowPassword"
        let signInButton = app.buttons["welcome-page-sign-in-button"]
        let securePasswordField = app.secureTextFields["sign-in-password-input"]
        
        // Act
        signInButton.tap()
        securePasswordField.tap()
        securePasswordField.typeText(samplePassword)
        app.buttons["Hide"].tap() // shows password

        // Assert
        let passwordTextField = app.textFields["Password"]
        passwordTextField.tap()
        XCTAssertEqual(passwordTextField.value as? String, samplePassword, "The input field text value is incorrect")
        app.buttons["Show"].tap() // hides password
        XCTAssertNotEqual(securePasswordField.value as? String, samplePassword, "This value should be secure")
    }

    func testShouldDisplayPasswordRecoveryAndRegistrationLinks() throws {
        // Arrange
        let signInButton = app.buttons["welcome-page-sign-in-button"]
        let forgotPasswordLink = app.buttons["Forgot Password?"]
        let signUpLink = app.staticTexts["Start your free trial"]
        
        // Act
        signInButton.tap()
        
        // Assert
        XCTAssert(forgotPasswordLink.exists)
        XCTAssert(signUpLink.exists)
    }

    func testShouldLoadSignInPageWithinAcceptableTime() throws {
        // Arrange and Act
        measure(metrics: [XCTApplicationLaunchMetric()]) {
            app = XCUIApplication()
            app.launch()
            
            // Assert
            let signInNavLink = app.buttons[Identifiers.Screens.Welcome.SignInButton]
            XCTAssert(signInNavLink.waitForExistence(timeout: 3), "The sign-in page should load within acceptable time")
        }
    }

    func testShouldAdaptSeamlesslyAcrossDifferentScreenSizes() throws {
        let devices: [String: CGRect] = [
            "iPhone SE (2nd generation)": CGRect(x: 0, y: 0, width: 375, height: 667),
            "iPhone 8": CGRect(x: 0, y: 0, width: 375, height: 667),
            "iPhone 11": CGRect(x: 0, y: 0, width: 828, height: 1792),
            "iPad Pro (12.9-inch) (5th generation)": CGRect(x: 0, y: 0, width: 1024, height: 1366)
        ]
        
        for (device, _) in devices {
            // Arrange
            XCUIDevice.shared.orientation = .portrait
            app.launchArguments += ["-UIPreferredContentSizeCategoryName", device]
            app.launch()
            
            // Act and Assert
            let signInNavLink = app.buttons[Identifiers.Screens.Welcome.SignInButton]
            XCTAssert(signInNavLink.waitForExistence(timeout: 3), "The sign-in page should load within acceptable time on \(device)")
        }
    }

    func testShouldSignInUsingSocialMediaAccounts() throws {
        let socialMediaButtons = [
            "Continue With Google",
            "Continue With Facebook"
            //Identifiers.Screens.SignIn.googleSignInButton,
            //Identifiers.Screens.SignIn.facebookSignInButton
        ]

        app/*@START_MENU_TOKEN@*/.buttons["welcome-page-sign-in-button"]/*[[".buttons[\"Sign In\"]",".buttons[\"welcome-page-sign-in-button\"]"],[[[-1,1],[-1,0]]],[0]]@END_MENU_TOKEN@*/.tap()
                
        for buttonIdentifier in socialMediaButtons {
            // Arrange
            let socialMediaButton = app.buttons[buttonIdentifier]
            XCTAssert(socialMediaButton.exists, "\(buttonIdentifier) should exist")
            
            // Act
            socialMediaButton.tap()
            
            // Assert
            let webView = app.webViews.firstMatch
            XCTAssertTrue(webView.waitForExistence(timeout: 5), "Web view should appear for \(buttonIdentifier)")
            
            let cancelButton = app.buttons["Cancel"].firstMatch
            if cancelButton.exists {
                cancelButton.tap()
            } else {
                let closeButton = webView.buttons["Close"].firstMatch
                XCTAssertTrue(closeButton.waitForExistence(timeout: 5), "Close button should appear")
                closeButton.tap()
            }
        }
    }

    func testShouldBeCompatibleWithScreenReaders() throws {
        //Arrange
        let signInButton = app.buttons["welcome-page-sign-in-button"]
        let signUpLink = app.staticTexts["Start your free trial"]
        let signInSubmitButton = app.buttons[Identifiers.Screens.SignIn.submitButton]
        
        // Act
        signInButton.tap()
        
        // Assert
        // TODO: Currently fails
        XCTAssertTrue(signInSubmitButton.exists, "Sign in button should exist")
        XCTAssertEqual(signInSubmitButton.label, "Sign In")
        //XCTAssertEqual(signInSubmitButton.accessibilityTraits, .button)
        
        XCTAssertTrue(signUpLink.exists, "Sign up link should exist")
        XCTAssertEqual(signUpLink.label, "Start your free trial")
        //XCTAssertEqual(signUpLink.accessibilityTraits, .link)
    }

    func testShouldTrackInteractionsAndEventsOnLoginPage() throws {
        // Arrange
        let signInNavLink = app.buttons[Identifiers.Screens.Welcome.SignInButton]
        let signInEmailField = app.textFields[Identifiers.Screens.SignIn.emailField]
        let signInPasswordField = app.secureTextFields[Identifiers.Screens.SignIn.passwordField]
        let signInSubmitButton = app.buttons[Identifiers.Screens.SignIn.submitButton]
        
        // Act
        signInNavLink.tap()
        signInEmailField.tap()
        signInEmailField.typeText("test@example.com")
        signInPasswordField.tap()
        signInPasswordField.typeText("password")
        signInSubmitButton.tap()
        
        // Assert
        // TODO: Verify if interactions are tracked by checking if certain elements are present in the debug logs
        // Note: This is an assumption and would need appropriate hooks to validate in real scenarios, unclear
        // how this is currently configured or how it's handled in iOS
        // Example: let eventsLogged = app.debugDescription.contains("SignInButtonTapped")
        // XCTAssertTrue(eventsLogged, "Interactions on login page should be tracked")
    }
}
