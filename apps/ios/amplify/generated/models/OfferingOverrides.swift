// swiftlint:disable all
import Amplify
import Foundation

public struct OfferingOverrides: Embeddable {
  var skipCreditCard: Bool?
  var trialDuration: Int?
  var trialFrequency: OfferingOverridesTrialFrequency?
}