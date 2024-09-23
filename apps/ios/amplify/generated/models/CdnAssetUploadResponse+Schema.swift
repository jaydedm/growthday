// swiftlint:disable all
import Amplify
import Foundation

extension CdnAssetUploadResponse {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case cdnUrl
    case checksum
    case uploadUrl
    case uploadUrlExpiration
    case uploadUrlRequestMethod
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let cdnAssetUploadResponse = CdnAssetUploadResponse.keys
    
    model.listPluralName = "CdnAssetUploadResponses"
    model.syncPluralName = "CdnAssetUploadResponses"
    
    model.fields(
      .field(cdnAssetUploadResponse.id, is: .required, ofType: .string),
      .field(cdnAssetUploadResponse.cdnUrl, is: .required, ofType: .string),
      .field(cdnAssetUploadResponse.checksum, is: .optional, ofType: .string),
      .field(cdnAssetUploadResponse.uploadUrl, is: .optional, ofType: .string),
      .field(cdnAssetUploadResponse.uploadUrlExpiration, is: .optional, ofType: .int),
      .field(cdnAssetUploadResponse.uploadUrlRequestMethod, is: .optional, ofType: .enum(type: CdnAssetUploadResponseUploadUrlRequestMethod.self))
    )
    }
}