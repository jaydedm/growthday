// swiftlint:disable all
import Amplify
import Foundation

public struct ThumbPreview: Embeddable {
  var width: Double
  var height: Double
  var duration: Double
  var url: String
  var frameWidth: Int
  var frameHeight: Int
  var frameCount: Int
}