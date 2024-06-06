// swiftlint:disable all
import Amplify
import Foundation

public struct PlaybackMediaResponse: Embeddable {
  var src: String
  var poster: String?
  var thumbPreview: ThumbPreview?
  var tracks: [Track?]?
}