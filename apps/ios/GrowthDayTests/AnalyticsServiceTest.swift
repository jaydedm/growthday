import XCTest
@testable import GrowthDay

final class AnalyticsServiceTest: XCTestCase {
    var mockRSClient: MockRudderStackClient!
    var analyticsService: AnalyticsService!
    
    override func setUp() {
        mockRSClient = MockRudderStackClient()
        analyticsService = AnalyticsService(rudderClient: mockRSClient)
    }
    
    override func tearDown() {
        mockRSClient = nil
        analyticsService = nil
        super.tearDown()
    }
    
    func testAnalyticsServiceTracksClickEvents() {
        // Arrange
        let clickEvent = Click(id: "test-button", type: .button, name: "Test Button")
        let expectedProperties: [String: Any] = [
            "element_id":"test-button",
            "type": "BUTTON",
            "name":"Test Button",
            "index": 0
        ]
        
        // Act
        analyticsService.track(event: clickEvent)
        
        // Assert
        XCTAssertEqual(mockRSClient.trackedEvent?.name, "Click", "Calls to track for Click events should have the event name 'Click'")
        if let actualProperties = mockRSClient.trackedEvent?.properties {
            assertPropertiesMatch(actual: actualProperties, expected: expectedProperties)
        } else {
            XCTFail("Tracked event properties are nil or not of the expected type")
        }
    }
    
    func testAnalyticsServiceTracksSrollEvents() {
        // Arrange
        let scrollEvent = Scroll(id: "test-id", type: InteractionType.swipe)
        let expectedProperties: [String: String] = [
            "element_id":"test-id",
            "type": "Swipe"
        ]
        
        // Act
        analyticsService.track(event: scrollEvent)
        
        // Assert
        XCTAssertEqual(mockRSClient.trackedEvent?.name, "Scroll", "Calls to track for Scroll events should have the event name 'Scroll'")
        if let actualProperties = mockRSClient.trackedEvent?.properties as? [String: String] {
            assertPropertiesMatch(actual: actualProperties, expected: expectedProperties)
        } else {
            XCTFail("Tracked event properties are nil or not of the expected type")
        }
    }
    
    func testAnalyticsTracksEventVisibleEvents() {
        // Arrange
        let visibleEvent = ElementVisible(id: "visible-element", type: .card, name: "Card 1")
        let expectedProperties: [String: Any] = [
            "element_id":"visible-element",
            "type":"CARD",
            "name":"Card 1",
            "index": 0
        ]
        
        // Act
        analyticsService.track(event: visibleEvent)
        
        // Assert
        XCTAssertEqual(mockRSClient.trackedEvent?.name, "Element Visible", "Calls to track for ElementVisible events should have the event name 'Element Visible'")
        if let actualProperties = mockRSClient.trackedEvent?.properties {
            assertPropertiesMatch(actual: actualProperties, expected: expectedProperties)
        } else {
            XCTFail("Tracked event properties are nil or not of the expected type")
        }
    }
    
    func testAnalyticsServiceIdentifiesUser() {
        // Arrange
        let userId = "test-user-id"
        
        // Act
        analyticsService.identify(userId: userId)
        
        // Assert
        XCTAssertEqual(mockRSClient.identifiedUser, userId)
    }
    
    func testAnalyticsServiceResetsSession() {
        // Act
        analyticsService.reset()
        
        // Assert
        XCTAssertEqual(mockRSClient.clearAnonId, false)
    }
}


func assertPropertiesMatch(actual: [String: Any], expected: [String: Any], message: String = "") {
    for key in actual.keys {
        guard let actualValue = actual[key], let expectedValue = expected[key] else {
            XCTFail("Value for key '\(key)' not found in one of the dictionaries. \(message)")
            continue
        }
        switch (actualValue, expectedValue) {
        case (let actualValue as String, let expectedValue as String):
            XCTAssertEqual(actualValue, expectedValue, "Values for key '\(key)' do not match. \(message)")
        case (let actualValue as Int, let expectedValue as Int):
            XCTAssertEqual(actualValue, expectedValue, "Values for key '\(key)' do not match. \(message)")
        default:
            XCTFail("Values for key '\(key)' are of different types or cannot be compared. \(message)")
        }
    }
}
