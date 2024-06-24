import XCTest

final class GrowthDayE2ETests: XCTestCase {
    private var app: XCUIApplication!

    // Before
    override func setUpWithError() throws {
        app = XCUIApplication()
        if isLoggedIn(app: app) {
            signOut(app: app)
        }
    }

    // After
    override func tearDownWithError() throws {
        let app = XCUIApplication()
        if isLoggedIn(app: app) {
            signOut(app: app)
        }

        super.tearDown()
    }
    
    func isLoggedIn(app: XCUIApplication) -> Bool {
        return app.tabBars.buttons[Identifiers.MainTabNavigator.menu].exists
    }
    
    func signOut(app: XCUIApplication) {
        let signOutButton = app.buttons[Identifiers.Screens.Menu.signOutButton]
        if app.tabBars.buttons[Identifiers.MainTabNavigator.menu].exists {
            app.tabBars.buttons[Identifiers.MainTabNavigator.menu].tap()
            if signOutButton.exists {
                signOutButton.tap()
            }
        }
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
}
