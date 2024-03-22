import XCTest
@testable import GrowthDay

final class AnalyticsServiceTest: XCTestCase {
    func testAnalyticsServiceTracksClickEvents() {
        // Act
        let clickEvent = Click(id: "test-button", type: .button, name: "Test Button")
        let expectedProperties: [String: Any] = [
            "element_id":"test-button",
            "type": "BUTTON",
            "name":"Test Button",
            "index": 0
        ]
        
        // Assert
        assertPropertiesMatch(actual: clickEvent.properties, expected: expectedProperties)
    }
    
    func testAnalyticsServiceTracksSrollEvents() {
        // Act
        let scrollEvent = Scroll(id: "test-id", type: InteractionType.swipe)
        let expectedProperties: [String: String] = [
            "element_id":"test-id",
            "type": "Swipe"
        ]
        
        // Assert
        assertPropertiesMatch(actual: scrollEvent.properties, expected: expectedProperties)
        
    }
    
    func testAnalyticsTracksEventVisibleEvents() {
        // Act
        let visibleEvent = ElementVisible(id: "visible-element", type: .card, name: "Card 1")
        let expectedProperties: [String: Any] = [
            "element_id":"visible-element",
            "type":"CARD",
            "name":"Card 1",
            "index": 0
        ]
        
        // Assert
        assertPropertiesMatch(actual: visibleEvent.properties, expected: expectedProperties)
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
