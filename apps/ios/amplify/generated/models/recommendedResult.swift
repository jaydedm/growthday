// swiftlint:disable all
import Amplify
import Foundation

public struct recommendedResult: Embeddable {
  var itemList: [recommendedItem?]?
}