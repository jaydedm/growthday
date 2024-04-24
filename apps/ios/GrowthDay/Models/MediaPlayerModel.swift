import SwiftUI
import AVKit

@Observable class MediaPlayerModel {
    var AVPlayerInstance = AVQueuePlayer()
    var currentItem: CurrentItem?
    var isVisible = false
    var isPlaying = false
    var isMinimized = false
    var playbackSpeed: Float = 1.0
    var currentPosition = "00:00"
    var orientation: UIDeviceOrientation = UIDevice.current.orientation
    var currentItemObservation: NSKeyValueObservation?
    var intervalObservation: Any?
    
    init() {
        addCurrentItemObserver()
    }
    
    deinit {
        currentItemObservation?.invalidate()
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
    
    func changePlaybackSpeed() {
        let speeds: [Float] = [1.0, 1.25, 1.5, 1.75, 2.0]
        if let currentIndex = speeds.firstIndex(of: playbackSpeed), currentIndex + 1 < speeds.count {
            playbackSpeed = speeds[currentIndex + 1]
        } else {
            playbackSpeed = speeds.first ?? 1.0
        }
        AVPlayerInstance.rate = playbackSpeed
    }
    
    func togglePlayPause() {
        if isPlaying {
            pause()
        } else {
            play()
        }
    }
    
    func add(_ playerItem: AVPlayerItem?) {
        if playerItem == nil { return }
        AVPlayerInstance.removeAllItems()
        AVPlayerInstance.insert(playerItem!, after: nil)
        self.play()
        self.isMinimized = false
        self.isVisible = true
    }
    
    func add(_ playerItems: [AVPlayerItem?]) {
        if playerItems.isEmpty { return }
        Task {
            AVPlayerInstance.removeAllItems()            
            playerItems.forEach { AVPlayerInstance.insert($0!, after: nil )}
            self.play()
            self.isMinimized = false
            self.isVisible = true
        }
    }
    
    func addCurrentItemObserver() {
        self.currentItemObservation = AVPlayerInstance.observe(\.currentItem, options: [.new]) {[weak self] item, change in
            if let newItem = change.newValue as? AVPlayerItem {
                self?.currentItem = CurrentItem(playerItem: newItem)
            }
        }
    }
    
    func addPlaybackIntervalObserver() {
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
    
    init(playerItem: AVPlayerItem) {
        Task {
            do {
                let metadata = playerItem.externalMetadata
                let titleItems = AVMetadataItem.metadataItems(from: metadata, filteredByIdentifier: .commonIdentifierTitle)
                let descriptionItems = AVMetadataItem.metadataItems(from: metadata, filteredByIdentifier: .commonIdentifierDescription)
                
                if let title = try await titleItems.first?.load(.value) as? String { self.title = title }
                if let description = try await descriptionItems.first?.load(.value) as? String { self.description = description }
            } catch {}
        }
    }
}
