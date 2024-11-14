// swiftlint:disable all
import Amplify
import Foundation

public struct CdnImage: Embeddable {
  var url: String?
  var cdnId: String?
  var width: Int?
  var height: Int?
}