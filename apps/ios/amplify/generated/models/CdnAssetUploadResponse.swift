// swiftlint:disable all
import Amplify
import Foundation

public struct CdnAssetUploadResponse: Embeddable {
  var id: String
  var cdnUrl: String
  var checksum: String?
  var uploadUrl: String?
  var uploadUrlExpiration: Int?
  var uploadUrlRequestMethod: CdnAssetUploadResponseUploadUrlRequestMethod?
}