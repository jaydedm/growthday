import SwiftUI
import Amplify
import AVKit

@Observable class MediaPlayerModel {
    var AVPlayerInstance = AVQueuePlayer()
    var currentItem: CurrentItem?
    var isPlaying = false
    var mode: PlayerMode = .hidden
    var currentPosition = "00:00"
    var orientation: UIDeviceOrientation = UIDevice.current.orientation
    var currentItemObservation: NSKeyValueObservation?
    var currentItemStatusObservation: NSKeyValueObservation?
    var intervalObservation: Any?
    var progress = Progress()
    
    init() {
        addCurrentItemObserver()
        addCurrentItemStatusObserver()
        do {
            try AVAudioSession.sharedInstance().setCategory(.playback)
        } catch {}
    }
    
    deinit {
        currentItemObservation?.invalidate()
        currentItemStatusObservation?.invalidate()
    }
    
    var playbackSpeed: Binding<Float> {
        Binding(
            get: { self.AVPlayerInstance.rate },
            set: { newRate in
                self.AVPlayerInstance.rate = newRate
            })
    }
    
    var sliderPosition: Binding<Double> {
        Binding(
            get: { self.AVPlayerInstance.currentTime().seconds },
            set: { time in
                let newTime = CMTime(seconds: time, preferredTimescale: 600)
                self.AVPlayerInstance.seek(to: newTime)
            })
    }
    
    func play() {
        AVPlayerInstance.play()
        isPlaying = true
        addPlaybackIntervalObserver()
    }
    
    func pause() {
        AVPlayerInstance.pause()
        isPlaying = false
        if let token = intervalObservation {
            AVPlayerInstance.removeTimeObserver(token)
            intervalObservation = nil
        }
    }
    
    func seekForward(seconds: Double = 15) {
        let currentTime = AVPlayerInstance.currentTime()
        let seekTime = CMTimeMakeWithSeconds(seconds, preferredTimescale: currentTime.timescale)
        let newPosition = CMTimeAdd(currentTime, seekTime)
        AVPlayerInstance.seek(to: newPosition)
    }
    
    func seekBackward(seconds: Double = 15) {
        let currentTime = AVPlayerInstance.currentTime()
        let seekTime = CMTimeMakeWithSeconds(seconds, preferredTimescale: currentTime.timescale)
        let newPosition = CMTimeSubtract(currentTime, seekTime)
        AVPlayerInstance.seek(to: newPosition)
    }
    
    func currentTimeInSeconds() -> Double  {
        return AVPlayerInstance.currentTime().seconds
    }
    
    func togglePlayPause() {
        if isPlaying {
            pause()
        } else {
            play()
        }
    }
    
    func add(_ playerItems: [AVPlayerItem?], playerMode: PlayerMode = .portrait, autoPlay: Bool = true) {
        if playerItems.isEmpty { return }
        Task {
            AVPlayerInstance.removeAllItems()
            playerItems.forEach { AVPlayerInstance.insert($0!, after: nil )}
            self.mode = playerMode
            if autoPlay { self.play() }
        }
    }

    
    private func getAVPlayerItemStartTime(item: AVPlayerItem) async -> CMTime {
        do {
            let playbackPercentageItems = item.externalMetadata.filter { $0.key as? String == "playbackPercentage" }
            if let playbackPercentageValue = try await playbackPercentageItems.first?.load(.value) as? Double {
                let seekTime = item.duration.seconds * (playbackPercentageValue / 100.0)
                return CMTime(seconds: seekTime, preferredTimescale: 600)
            }
        } catch {}
        
        return CMTime(seconds: 0, preferredTimescale: 600)
    }
    
    /// Listen to `currentItem` status changes. Responsible for seeking to last progress on `currentItem` before playing.
    private func addCurrentItemStatusObserver() {
        self.currentItemStatusObservation = AVPlayerInstance.observe(\.currentItem?.status, options: [.new]) {[weak self] player, status in
            if player.currentItem?.status == .readyToPlay,
                let currentItem = player.currentItem,
                let duration = player.currentItem?.duration {
                guard duration.isValid && duration.isNumeric && duration.seconds.isFinite else { return }
                
                Task {
                    if let time = await self?.getAVPlayerItemStartTime(item: currentItem) {
                        await self?.AVPlayerInstance.seek(to: time)
                    }
                }
            }
        }
    }
    
    /// Update the `currentItem` when it changes in the player
    private func addCurrentItemObserver() {
        self.currentItemObservation = AVPlayerInstance.observe(\.currentItem, options: [.new]) {[weak self] item, change in
            if let newItem = change.newValue as? AVPlayerItem {
                self?.currentItem = CurrentItem(playerItem: newItem)
                Task { await self?.progress.create(newItem)}
            }
        }
    }
    
    /// Callback fired each second while player is playing.
    /// Used to update the current time in the `MediaPlayerView`
    /// Used to update progress every 15 seconds
    private func addPlaybackIntervalObserver() {
        let interval = CMTime(seconds: 1, preferredTimescale: CMTimeScale(NSEC_PER_SEC))
        intervalObservation = AVPlayerInstance.addPeriodicTimeObserver(forInterval: interval, queue: .main) { time in
            withAnimation {
                /// Update Current Position for UI
                guard let currentItemDuration = self.AVPlayerInstance.currentItem?.duration else { return }
                if currentItemDuration.seconds.isFinite { self.currentItem?.duration = currentItemDuration.seconds }
                self.currentPosition = formatTime(seconds: time.seconds)
                
                /// Update progress every 15 seconds
                guard Int(time.seconds) % 15 == 0 && Int(time.seconds) > 0 else { return }
                guard let duration = self.currentItem?.duration else { return }
                
                Task {
                    await self.progress.update((time.seconds / duration) * 100)
                }
            }
        }
    }
}

@Observable class CurrentItem {
    var title: String? = nil
    var description: String? = nil
    var duration = Double(1)
    var shareUrl: String? = nil
    
    init(playerItem: AVPlayerItem) {
        Task {
            do {
                let metadata = playerItem.externalMetadata
                let titleItems = AVMetadataItem.metadataItems(from: metadata, filteredByIdentifier: .commonIdentifierTitle)
                let descriptionItems = AVMetadataItem.metadataItems(from: metadata, filteredByIdentifier: .commonIdentifierDescription)
                let sharingItems = metadata.filter { $0.key as? String == "shareUrl" }
                
                if let title = try await titleItems.first?.load(.value) as? String { self.title = title }
                if let description = try await descriptionItems.first?.load(.value) as? String { self.description = description }
                if let shareUrl = try await sharingItems.first?.load(.stringValue) { self.shareUrl = shareUrl }
            } catch {}
        }
    }
}

enum PlayerMode {
    case portrait
    case portraitFocused
    case landscapeFocused
    case minimized
    case hidden
}
