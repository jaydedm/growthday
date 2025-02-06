import Foundation
import AVFoundation

protocol Playable {
    var id: String { get }
    var entityType: EntityType { get }
    var imageUrl: URL? { get }
    var title: String { get }
    var description: String? { get }
    var assets: Items<Asset>? { get }
    var playbackPercentage: Double? { get }
    var shareUrl: String? { get }
    var recommendationId: String? { get }

    func asAVPlayerItem() -> AVPlayerItem?
}

extension Playable {
    /// Get AVPlayerItems for the current model.
    /// Default implementation assumes media content is coming from Wistia.
    func asAVPlayerItem() -> AVPlayerItem? {
        guard let locator = assets?.items.first?.locator,
              let itemUrl = URL(string: "https://fast.wistia.com/embed/medias/\(locator).m3u8") else {
            return nil
        }
        let playerItem = AVPlayerItem(url: itemUrl)
        playerItem.externalMetadata = externalMetadata()
        return playerItem
    }

    /// Creates AVMetadataItems for Playable Models
    func externalMetadata() -> [AVMetadataItem] {
        return defaultMetadata()
    }
    /// Base implementation of defaultMetadata
    func defaultMetadata() -> [AVMetadataItem] {
        /// Title Metadata
        let titleMetadataItem = AVMutableMetadataItem()
        titleMetadataItem.identifier = .commonIdentifierTitle
        titleMetadataItem.value = title as NSString
        titleMetadataItem.extendedLanguageTag = "und"

        /// ID Metadata
        let idMetadataItem = AVMutableMetadataItem()
        idMetadataItem.identifier = .commonIdentifierAssetIdentifier
        idMetadataItem.value = id as NSString
        idMetadataItem.extendedLanguageTag = "und"

        /// Entity Type Metadata
        let entityTypeMetadataItem = AVMutableMetadataItem()
        entityTypeMetadataItem.identifier = .commonIdentifierType
        entityTypeMetadataItem.value = entityType.rawValue as NSString
        entityTypeMetadataItem.extendedLanguageTag = "und"

        /// Share Metadata
        let shareUrlMetadataItem = AVMutableMetadataItem()
        shareUrlMetadataItem.key = "shareUrl" as (NSCopying & NSObjectProtocol)?
        shareUrlMetadataItem.keySpace = .common
        shareUrlMetadataItem.value = shareUrl as (NSCopying & NSObjectProtocol)?
        shareUrlMetadataItem.locale = Locale.current

        /// Description Metadata
        let descriptionMetadataItem = AVMutableMetadataItem()
        descriptionMetadataItem.identifier = .commonIdentifierDescription

        if let description = description {
            descriptionMetadataItem.value = description as NSString
        }
        descriptionMetadataItem.extendedLanguageTag = "und"

        /// Playback Percentage Metadata
        let playbackPercentageMetadataItem = AVMutableMetadataItem()
        playbackPercentageMetadataItem.key = "playbackPercentage" as (NSCopying & NSObjectProtocol)?
        playbackPercentageMetadataItem.keySpace = .common
        playbackPercentageMetadataItem.value = (playbackPercentage ?? 0) as NSNumber
        playbackPercentageMetadataItem.locale = Locale.current

        let artworkMetadataItem = AVMutableMetadataItem()
        artworkMetadataItem.identifier = .commonIdentifierArtwork
        if let imageUrlString = imageUrl?.absoluteString {
            artworkMetadataItem.value = imageUrlString as NSString
        }
        artworkMetadataItem.extendedLanguageTag = "und"

        /// Resource URLs Metadata
        let resourceUrlsMetadataItem = AVMutableMetadataItem()
        resourceUrlsMetadataItem.key = "resourceUrls" as (NSCopying & NSObjectProtocol)?
        resourceUrlsMetadataItem.keySpace = .common
        let validUrls = self.assets?.items
            .filter { $0.assetType == .pdfUrl && URL(string: $0.locator) != nil }
            .compactMap { $0.locator }
            .joined(separator: ", ")
        resourceUrlsMetadataItem.value = (validUrls ?? "") as NSString
        resourceUrlsMetadataItem.locale = Locale.current

        /// Recommendation Id Metadata
        let recommendationIdMetadataItem = AVMutableMetadataItem()
        recommendationIdMetadataItem.key = "recommendationId" as (NSCopying & NSObjectProtocol)?
        recommendationIdMetadataItem.keySpace = .common
        recommendationIdMetadataItem.value = recommendationId as (NSCopying & NSObjectProtocol)?

        return [titleMetadataItem, entityTypeMetadataItem, descriptionMetadataItem, shareUrlMetadataItem, idMetadataItem, playbackPercentageMetadataItem, artworkMetadataItem, resourceUrlsMetadataItem, recommendationIdMetadataItem]
    }
}
