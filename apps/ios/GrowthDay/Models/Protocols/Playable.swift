import Foundation
import AVFoundation

protocol Playable {
    var id: String { get }
    var imageUrl: URL? { get }
    var title: String { get }
    var AVPlayerItems: [AVPlayerItem?] { get }
}
