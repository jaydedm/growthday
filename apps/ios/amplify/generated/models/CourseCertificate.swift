// swiftlint:disable all
import Amplify
import Foundation

public struct CourseCertificate: Model {
  public let entityId: String
  public let owner: String
  public var image: CdnImage
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(entityId: String,
      owner: String,
      image: CdnImage) {
    self.init(entityId: entityId,
      owner: owner,
      image: image,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(entityId: String,
      owner: String,
      image: CdnImage,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.entityId = entityId
      self.owner = owner
      self.image = image
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}