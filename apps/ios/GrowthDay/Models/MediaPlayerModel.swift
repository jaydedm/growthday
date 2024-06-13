import SwiftUI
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
    
    private func addCurrentItemObserver() {
        self.currentItemObservation = AVPlayerInstance.observe(\.currentItem, options: [.new]) {[weak self] item, change in
            if let newItem = change.newValue as? AVPlayerItem {
                self?.currentItem = CurrentItem(playerItem: newItem)
            }
        }
    }
    
    private func addPlaybackIntervalObserver() {
        let interval = CMTime(seconds: 1, preferredTimescale: CMTimeScale(NSEC_PER_SEC))
        intervalObservation = AVPlayerInstance.addPeriodicTimeObserver(forInterval: interval, queue: .main) { time in
            withAnimation {
                guard let currentItemDuration = self.AVPlayerInstance.currentItem?.duration else { return }
                if currentItemDuration.seconds.isFinite { self.currentItem?.duration = currentItemDuration.seconds }
                self.currentPosition = formatTime(seconds: time.seconds)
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
