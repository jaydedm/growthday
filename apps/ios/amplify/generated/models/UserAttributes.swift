// swiftlint:disable all
import Amplify
import Foundation

public struct UserAttributes: Embeddable {
  var intents: [String?]?
  var surveyCustCategory: UserAttributesSurveyCustCategory?
  var surveyInterests: [String?]?
}