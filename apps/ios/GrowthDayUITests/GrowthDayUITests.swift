import XCTest

final class GrowthDayUITests: XCTestCase {
    private var app: XCUIApplication!

    // Before
    override func setUpWithError() throws {
        app = XCUIApplication()
        app.launchArguments = ["--ui-testing"]
    }

    // After
    override func tearDownWithError() throws {
        app.terminate()
        app = nil
    }
    
    func testSignInSuccess() throws {
        // Arrange
        app.launch()
        let signInNavLink = app.buttons[TestID.Buttons.welcomePageSignInButton]
        let signInEmailField = app.textFields[TestID.Inputs.signInEmailField]
        let signInPasswordField = app.secureTextFields[TestID.Inputs.signInPasswordField]
        let signInSubmitButton = app.buttons[TestID.Buttons.signInSubmitButton]
        
        // Act
        signInNavLink.tap()
        signInEmailField.tap()
        signInEmailField.typeText(MockSuccessCreds.email)
        signInPasswordField.tap()
        signInPasswordField.typeText(MockSuccessCreds.password)
        signInSubmitButton.tap()
        
        // Assert
        let userIdText = app.staticTexts[TestID.userIdText]
        XCTAssert(userIdText.exists, "On sign-in success, user should be taken to dashboard")
    }
    
    func testSignInFailure() throws {
        // Arrange
        app.launch()
        let signInNavLink = app.buttons[TestID.Buttons.welcomePageSignInButton]
        let signInEmailField = app.textFields[TestID.Inputs.signInEmailField]
        let signInPasswordField = app.secureTextFields[TestID.Inputs.signInPasswordField]
        let signInSubmitButton = app.buttons[TestID.Buttons.signInSubmitButton]
        
        // Act
        signInNavLink.tap()
        signInEmailField.tap()
        signInEmailField.typeText("invalid@email.com")
        signInPasswordField.tap()
        signInPasswordField.typeText("badPassword")
        signInSubmitButton.tap()
        
        // Assert
        let userIdText = app.staticTexts[TestID.userIdText]
        XCTAssertFalse(userIdText.exists)
        XCTAssert(signInEmailField.exists)
        XCTAssert(signInPasswordField.exists, "On sign-in failure, user should remain on sign in screen")
    }
    
    func testSignUpSuccess() throws {
        // Arrange
        app.launchEnvironment = ["--isSignedIn": "0"]
        app.launch()
        let signUpNavLink = app.buttons[TestID.Buttons.welcomePagePickPlanButton]
        let signUpEmailField = app.textFields[TestID.Inputs.signUpEmailField]
        let signUpPasswordField = app.secureTextFields[TestID.Inputs.signUpPasswordField]
        let signUpSubmitButton = app.buttons[TestID.Buttons.signUpSubmitButton]
        
        // Act
        signUpNavLink.tap()
        signUpEmailField.tap()
        signUpEmailField.typeText(MockSuccessCreds.email)
        signUpPasswordField.tap()
        signUpPasswordField.typeText(MockSuccessCreds.password)
        signUpSubmitButton.tap()
        
        // Assert
        let userIdText = app.staticTexts[TestID.userIdText]
        XCTAssert(userIdText.exists, "On sign-up success, user should be signed in and taken to Dashboard")
    }
    
    func testSignUpFailure() throws {
        // Arrange
        app.launchEnvironment = ["--isSignedIn": "0"]
        app.launch()
        let signUpNavLink = app.buttons[TestID.Buttons.welcomePagePickPlanButton]
        let signUpEmailField = app.textFields[TestID.Inputs.signUpEmailField]
        let signUpPasswordField = app.secureTextFields[TestID.Inputs.signUpPasswordField]
        let signUpSubmitButton = app.buttons[TestID.Buttons.signUpSubmitButton]
        
        // Act
        signUpNavLink.tap()
        signUpEmailField.tap()
        signUpEmailField.typeText("invalid@email.com")
        signUpPasswordField.tap()
        signUpPasswordField.typeText("badPassword")
        signUpSubmitButton.tap()
        
        // Assert
        let userIdText = app.staticTexts[TestID.userIdText]
        XCTAssertFalse(userIdText.exists)
        XCTAssert(signUpEmailField.exists)
        XCTAssert(signUpPasswordField.exists, "On sign-up failure, user should remain on sign up screen.")
    }
    
    func testSignOut() throws {
        // Arrange
        app.launchEnvironment = ["--isSignedIn": "1"]
        app.launch()
        let signOutButton = app.buttons[TestID.Buttons.signOutButton]
        let signUpNavLink = app.buttons[TestID.Buttons.welcomePagePickPlanButton]
        let signInNavLink = app.buttons[TestID.Buttons.welcomePageSignInButton]
        
        // Act
        signOutButton.tap()
        
        // Assert
        XCTAssert(signUpNavLink.exists)
        XCTAssert(signInNavLink.exists, "On sign-out, user should be taken to landing page")
    }
    
    func testBottomNav() throws {
        // Arrange
        app.launchEnvironment = ["--isSignedIn": "1"]
        app.launch()
        
        let homeButton = app.buttons[TestID.Nav.homeTab]
        let learnButton = app.buttons[TestID.Nav.learnTab]
        let searchButton = app.buttons[TestID.Nav.searchTab]
        let menuButton = app.buttons[TestID.Nav.menuTab]
        
        
        learnButton.tap()
        let learnScreen = app.staticTexts[TestID.Screen.learn]
        XCTAssert(learnScreen.exists, "Should navigate to learn screen")
        
        searchButton.tap()
        let searchScreen = app.staticTexts[TestID.Screen.search]
        XCTAssert(searchScreen.exists, "Should navigate to search screen")
        
        menuButton.tap()
        let menuScreen = app.staticTexts[TestID.Screen.menu]
        XCTAssert(menuScreen.exists, "Should navigate to menu screen")
        
        homeButton.tap()
        let userIdText = app.staticTexts[TestID.userIdText]
        XCTAssert(userIdText.exists, "Should navigate to dashboard screen")
    }
}
