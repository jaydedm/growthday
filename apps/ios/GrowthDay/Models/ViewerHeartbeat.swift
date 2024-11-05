import Foundation
import Amplify
import AVFoundation

class ViewerHeartbeat {
    
    var entityId: String?
    var sessionId: String?
    
    // MARK: - Public Methods
    
    /// Starts the heartbeat for the given AVPlayerItem
    func startHeartbeat(for item: AVPlayerItem, playbackPercentage: Double = 0) async {
        if let entityId = await getId(for: item) {
            self.entityId = entityId
           
            if let response = await GrowthDayAPI.mutate(request: .sendViewHeartbeat(entityId: entityId)) {
                self.sessionId = response.sessionId
            }
           
        }
    }
    
    /// Updates the heartbeat
    func updateHeartbeat() async {
        guard let entityId = entityId, let sessionId = sessionId else {
            print("ERROR: Cannot update heartbeat, entityId or sessionId is missing.")
            return
        }
        
        await GrowthDayAPI.mutate(request: .sendViewHeartbeat(entityId: entityId, sessionId: sessionId))

    }
    
    // MARK: - Private Methods
    
    /// Extracts the ID from the AVPlayerItem metadata
    private func getId(for item: AVPlayerItem) async -> String? {
        do {
            let idItems = AVMetadataItem.metadataItems(from: item.externalMetadata, filteredByIdentifier: .commonIdentifierAssetIdentifier)
            if let id = try await idItems.first?.load(.value) as? String {
                return id
            }
        } catch { print("ERROR: Error getting metadata from AVPlayerItem")}
        return nil
    }
    
  
}
