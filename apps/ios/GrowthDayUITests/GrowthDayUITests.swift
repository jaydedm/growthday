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
    
    func testSignUpSuccess() throws {
        // Arrange
        app.launchEnvironment = ["--isSignedIn": "0"]
        app.launch()
        let signUpNavLink = app.buttons[Identifiers.Screens.Welcome.PickPlanButton]
        let signUpEmailField = app.textFields[Identifiers.Screens.SignUp.emailField]
        let signUpPasswordField = app.secureTextFields[Identifiers.Screens.SignUp.passwordField]
        let signUpSubmitButton = app.buttons[Identifiers.Screens.SignUp.submitButton]
        
        // Act
        signUpNavLink.tap()
        signUpEmailField.tap()
        signUpEmailField.typeText(MockSuccessCreds.email)
        signUpPasswordField.tap()
        signUpPasswordField.typeText(MockSuccessCreds.password)
        signUpSubmitButton.tap()
        
        // Assert
        let userIdText = app.staticTexts[Identifiers.Screens.Dashboard.userIdText]
        XCTAssert(userIdText.exists, "On sign-up success, user should be signed in and taken to Dashboard")
    }
    
    func testSignUpFailure() throws {
        // Arrange
        app.launchEnvironment = ["--isSignedIn": "0"]
        app.launch()
        let signUpNavLink = app.buttons[Identifiers.Screens.Welcome.PickPlanButton]
        let signUpEmailField = app.textFields[Identifiers.Screens.SignUp.emailField]
        let signUpPasswordField = app.secureTextFields[Identifiers.Screens.SignUp.passwordField]
        let signUpSubmitButton = app.buttons[Identifiers.Screens.SignUp.submitButton]
        
        // Act
        signUpNavLink.tap()
        signUpEmailField.tap()
        signUpEmailField.typeText("invalid@email.com")
        signUpPasswordField.tap()
        signUpPasswordField.typeText("badPassword")
        signUpSubmitButton.tap()
        
        // Assert
        let userIdText = app.staticTexts[Identifiers.Screens.Dashboard.userIdText]
        XCTAssertFalse(userIdText.exists)
        XCTAssert(signUpEmailField.exists)
        XCTAssert(signUpPasswordField.exists, "On sign-up failure, user should remain on sign up screen.")
    }
    
    func testBottomNav() throws {
        // Arrange
        app.launchEnvironment = ["--isSignedIn": "1"]
        app.launch()
        
        let homeButton = app.buttons[Identifiers.MainTabNavigator.home]
        let learnButton = app.buttons[Identifiers.MainTabNavigator.learn]
        let searchButton = app.buttons[Identifiers.MainTabNavigator.search]
        let menuButton = app.buttons[Identifiers.MainTabNavigator.menu]
        
        
        learnButton.tap()
        let learnScreen = app.staticTexts[Identifiers.Screens.Learn.title]
        XCTAssert(learnScreen.exists, "Should navigate to learn screen")
        
        searchButton.tap()
        let searchScreen = app.staticTexts[Identifiers.Screens.Search.title]
        XCTAssert(searchScreen.exists, "Should navigate to search screen")
        
        menuButton.tap()
        let menuScreen = app.staticTexts[Identifiers.Screens.Menu.title]
        XCTAssert(menuScreen.exists, "Should navigate to menu screen")
        
        homeButton.tap()
        let userIdText = app.staticTexts[Identifiers.Screens.Dashboard.userIdText]
        XCTAssert(userIdText.exists, "Should navigate to dashboard screen")
    }
}
