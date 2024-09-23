// swiftlint:disable all
import Amplify
import Foundation

public enum AssetType: String, EnumPersistable {
  case imageUrl = "IMAGE_URL"
  case audioUrl = "AUDIO_URL"
  case pdfUrl = "PDF_URL"
  case videoUrl = "VIDEO_URL"
  case liveRoomUrl = "LIVE_ROOM_URL"
  case vimeoId = "VIMEO_ID"
  case wistiaId = "WISTIA_ID"
  case youtubeId = "YOUTUBE_ID"
}