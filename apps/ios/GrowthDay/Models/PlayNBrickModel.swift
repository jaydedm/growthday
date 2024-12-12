import SwiftUI
import OSLog
import AVFoundation
import SwiftData

@Observable
class PlayNBrickModel {
    var player: MediaPlayerModel?
    var mediaObserver: Any?
    var currentItemObservation: NSKeyValueObservation?
    var enforceEntitlementsAt: Int = 0
    var requiredEntitlements: [Entitlement] = []
    var context: ModelContext?
    
    @ObservationIgnored
    var logger = Logger(subsystem: "Play n Brick", category: "Media")
    
    @MainActor
    func configure(_ player: MediaPlayerModel, context: ModelContext) {
        self.player = player
        self.context = context
        enforceEntitlementsAt = StatsigService.store(for: .enforceMediaEntitlementsAt, defaultValue: 0)
        addMediaListener()
        addCurrentItemObserver()
        logger.info("Configured PlayNBrick Successfully")
    }
    
    func addMediaListener() {
        guard let player else {
            return logger.error("Tried to add growth loop media listeners without a player instance. Call configure() first.")
        }
        
        guard player.mode != .bricked else { return }
        
        let interval = CMTime(seconds: 30, preferredTimescale: CMTimeScale(NSEC_PER_SEC))
        self.mediaObserver = player.AVPlayerInstance.addPeriodicTimeObserver(forInterval: interval, queue: .main) { time in
            guard self.player?.mode != .bricked else { return }
            guard Int(time.seconds) > 0 else { return }
            
            Task {
                await self.updateEntitlementInfo()
                guard Int(time.seconds) >= self.enforceEntitlementsAt else {
                    self.logger.info("Not time to enforce entitlements yet. currentTime: \(Int(time.seconds)), enforceAt: \(self.enforceEntitlementsAt)")
                    return
                }
                
                if !self.requiredEntitlements.isEmpty {
                    await self.enforceEntitlements()
                }
            }
        }
    }
    
    func addCurrentItemObserver() {
        guard let player else {
            return logger.error("Tried to add growth loop media listeners without a player instance. Call configure() first.")
        }
        
        guard player.mode != .bricked else { return }
        
        self.currentItemObservation = player.AVPlayerInstance.observe(\.currentItem, options: [.new]) {player, change in
            guard player.currentItem != nil else { return }
            guard self.player?.mode != .bricked else { return }
            
            DispatchQueue.main.async {
                Task {
                    await self.updateEntitlementInfo()
                    guard let currentTime = self.player?.AVPlayerInstance.currentTime().seconds,
                          currentTime.isNaN,
                          currentTime.isFinite
                    else { return }
                    
                    guard Int(currentTime) >= self.enforceEntitlementsAt else {
                        self.logger.info("Not time to enforce entitlements yet. currentTime: \(Int(currentTime)), enforceAt: \(self.enforceEntitlementsAt)")
                        return
                    }
                    
                    if !self.requiredEntitlements.isEmpty {
                        await self.enforceEntitlements()
                    }
                }
            }
        }
    }
    
    @MainActor
    private func enforceEntitlements() async {
        if await !RevenueCatService.hasValidEntitlement(self.requiredEntitlements) {
            withAnimation {
                logger.info("User doesn't have valid entitlements, setting player mode to Bricked")
                self.player?.mode = .bricked
            }
            
            if player?.currentItem?.entityType == .event,
               !isMediaBricked()
            {
                var deferInterval: TimeInterval = 5 // Stop playback after 5 seconds... will be 5 mins
                logger.info("Starting audio-only preview of the live event")
                DispatchQueue.main.asyncAfter(deadline: .now() + deferInterval) { [weak self] in
                    self?.player?.pause()
                    self?.brickMedia()
                }
            } else {
                player?.pause()
                brickMedia()
            }
        } else {
            self.logger.info("User Entitlements are ok")
        }
    }
    
    private func updateEntitlementInfo() async {
        guard let entityId = player?.currentItem?.entityId else { return }
        guard let response = await GrowthDayAPI.query(request: .getEntity(id: entityId)) else { return }
        
        if let _enforceEntitlementsAt = response.enforceEntitlementsAt {
            enforceEntitlementsAt = _enforceEntitlementsAt
        } else {
            enforceEntitlementsAt = StatsigService.store(for: .enforceMediaEntitlementsAt, defaultValue: 0)
        }
        
        if let _requiredEntitlements = response.requiredEntitlements {
            requiredEntitlements = _requiredEntitlements.compactMap {
                Entitlement(rawValue: $0 ?? "")
            }
        } else {
            requiredEntitlements = []
        }
        
        logger.info("Updated Entitlement Info, enforceEntitlementsAt: \(self.enforceEntitlementsAt), requiredEntitlements: \(self.requiredEntitlements)")
    }
    
    private func brickMedia() {
        guard let context else { return logger.error("Tried to brick media without initializing. Call configure() first.") }
        guard let id = player?.currentItem?.entityId else { return }
        let media = BrickedMedia(id: id)
        
        context.insert(media)
        logger.info("Media Playback is bricked for \(media.id)")
    }
    
    private func isMediaBricked() -> Bool {
        guard let context else {
            logger.error("Tried to brick media without initializing. Call configure() first.")
            return true
        }
        guard let id = player?.currentItem?.entityId else { return true }
        let descriptor = FetchDescriptor<BrickedMedia>(predicate: #Predicate { $0.id == id })
        
        let media = try? context.fetch(descriptor)
        return media?.first != nil
    }
}

@Model
class BrickedMedia {
    var id: String
    
    init(id: String) {
        self.id = id
    }
}
