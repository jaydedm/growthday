// swiftlint:disable all
import Amplify
import Foundation

public struct DashboardProgressItem: Embeddable {
  var completeTime: Temporal.DateTime?
  var parentId: String
}