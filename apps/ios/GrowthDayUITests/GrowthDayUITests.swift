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
        let signInNavLink = app.buttons[TestIDs.Screens.Welcome.SignInButton]
        let signInEmailField = app.textFields[TestIDs.Screens.SignIn.emailField]
        let signInPasswordField = app.secureTextFields[TestIDs.Screens.SignIn.passwordField]
        let signInSubmitButton = app.buttons[TestIDs.Screens.SignIn.submitButton]
        
        // Act
        signInNavLink.tap()
        signInEmailField.tap()
        signInEmailField.typeText(MockSuccessCreds.email)
        signInPasswordField.tap()
        signInPasswordField.typeText(MockSuccessCreds.password)
        signInSubmitButton.tap()
        
        // Assert
        let userIdText = app.staticTexts[TestIDs.Screens.Dashboard.userIdText]
        XCTAssert(userIdText.exists, "On sign-in success, user should be taken to dashboard")
    }
    
    func testSignInFailure() throws {
        // Arrange
        app.launch()
        let signInNavLink = app.buttons[TestIDs.Screens.Welcome.SignInButton]
        let signInEmailField = app.textFields[TestIDs.Screens.SignIn.emailField]
        let signInPasswordField = app.secureTextFields[TestIDs.Screens.SignIn.passwordField]
        let signInSubmitButton = app.buttons[TestIDs.Screens.SignIn.submitButton]
        
        // Act
        signInNavLink.tap()
        signInEmailField.tap()
        signInEmailField.typeText("invalid@email.com")
        signInPasswordField.tap()
        signInPasswordField.typeText("badPassword")
        signInSubmitButton.tap()
        
        // Assert
        let userIdText = app.staticTexts[TestIDs.Screens.Dashboard.userIdText]
        XCTAssertFalse(userIdText.exists)
        XCTAssert(signInEmailField.exists)
        XCTAssert(signInPasswordField.exists, "On sign-in failure, user should remain on sign in screen")
    }
    
    func testSignUpSuccess() throws {
        // Arrange
        app.launchEnvironment = ["--isSignedIn": "0"]
        app.launch()
        let signUpNavLink = app.buttons[TestIDs.Screens.Welcome.PickPlanButton]
        let signUpEmailField = app.textFields[TestIDs.Screens.SignUp.emailField]
        let signUpPasswordField = app.secureTextFields[TestIDs.Screens.SignUp.passwordField]
        let signUpSubmitButton = app.buttons[TestIDs.Screens.SignUp.submitButton]
        
        // Act
        signUpNavLink.tap()
        signUpEmailField.tap()
        signUpEmailField.typeText(MockSuccessCreds.email)
        signUpPasswordField.tap()
        signUpPasswordField.typeText(MockSuccessCreds.password)
        signUpSubmitButton.tap()
        
        // Assert
        let userIdText = app.staticTexts[TestIDs.Screens.Dashboard.userIdText]
        XCTAssert(userIdText.exists, "On sign-up success, user should be signed in and taken to Dashboard")
    }
    
    func testSignUpFailure() throws {
        // Arrange
        app.launchEnvironment = ["--isSignedIn": "0"]
        app.launch()
        let signUpNavLink = app.buttons[TestIDs.Screens.Welcome.PickPlanButton]
        let signUpEmailField = app.textFields[TestIDs.Screens.SignUp.emailField]
        let signUpPasswordField = app.secureTextFields[TestIDs.Screens.SignUp.passwordField]
        let signUpSubmitButton = app.buttons[TestIDs.Screens.SignUp.submitButton]
        
        // Act
        signUpNavLink.tap()
        signUpEmailField.tap()
        signUpEmailField.typeText("invalid@email.com")
        signUpPasswordField.tap()
        signUpPasswordField.typeText("badPassword")
        signUpSubmitButton.tap()
        
        // Assert
        let userIdText = app.staticTexts[TestIDs.Screens.Dashboard.userIdText]
        XCTAssertFalse(userIdText.exists)
        XCTAssert(signUpEmailField.exists)
        XCTAssert(signUpPasswordField.exists, "On sign-up failure, user should remain on sign up screen.")
    }
    
    func testSignOut() throws {
        // Arrange
        app.launchEnvironment = ["--isSignedIn": "1"]
        app.launch()
        let signOutButton = app.buttons[TestIDs.Screens.Dashboard.signOutButton]
        let signUpNavLink = app.buttons[TestIDs.Screens.Welcome.PickPlanButton]
        let signInNavLink = app.buttons[TestIDs.Screens.Welcome.SignInButton]
        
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
        
        let homeButton = app.buttons[TestIDs.MainTabNavigator.home]
        let learnButton = app.buttons[TestIDs.MainTabNavigator.learn]
        let searchButton = app.buttons[TestIDs.MainTabNavigator.search]
        let menuButton = app.buttons[TestIDs.MainTabNavigator.menu]
        
        
        learnButton.tap()
        let learnScreen = app.staticTexts[TestIDs.Screens.Learn.title]
        XCTAssert(learnScreen.exists, "Should navigate to learn screen")
        
        searchButton.tap()
        let searchScreen = app.staticTexts[TestIDs.Screens.Search.title]
        XCTAssert(searchScreen.exists, "Should navigate to search screen")
        
        menuButton.tap()
        let menuScreen = app.staticTexts[TestIDs.Screens.Menu.title]
        XCTAssert(menuScreen.exists, "Should navigate to menu screen")
        
        homeButton.tap()
        let userIdText = app.staticTexts[TestIDs.Screens.Dashboard.userIdText]
        XCTAssert(userIdText.exists, "Should navigate to dashboard screen")
    }
}
