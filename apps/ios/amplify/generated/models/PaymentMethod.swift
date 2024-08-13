// swiftlint:disable all
import Amplify
import Foundation

public struct PaymentMethod: Embeddable {
  var id: String
  var brand: String
  var last4: String
  var expMonth: Int
  var expYear: Int
  var name: String?
  var address: Address?
}