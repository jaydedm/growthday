// swiftlint:disable all
import Amplify
import Foundation

public struct StartMeetupResponse: Embeddable {
  var token: String?
  var url: String?
  var chatRoomId: String?
}