import SwiftUI
import AVKit

@Observable class MediaPlayerModel {
    var AVPlayerInstance = AVPlayer()
    var isVisible = false
    var isPlaying = false
    var isMinimized = false
    var playbackSpeed: Float = 1.0
    var currentPosition = "00:00"
    var duration = Double(0)
    var orientation: UIDeviceOrientation = UIDevice.current.orientation
    var timeObserverToken: Any?
    var YOffset: Double {
        isMinimized ? 0 : 72
    }
    var width: CGFloat {
        isMinimized ? 128 : UIScreen.main.bounds.width
    }
    var height: CGFloat  {
        isMinimized ? 72 : UIScreen.main.bounds.width * (9/16)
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
        addPlayerObserver()
    }
    
    func pause() {
        AVPlayerInstance.pause()
        isPlaying = false
        if let token = timeObserverToken {
            AVPlayerInstance.removeTimeObserver(token)
            timeObserverToken = nil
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
            AVPlayerInstance.pause()
        } else {
            AVPlayerInstance.play()
        }
        isPlaying.toggle()
    }
    
    func addPlayerItem(playerItem: AVPlayerItem) {
        AVPlayerInstance.replaceCurrentItem(with: playerItem)
    }
    
    func addPlayerObserver() {
        let interval = CMTime(seconds: 1, preferredTimescale: CMTimeScale(NSEC_PER_SEC))
        timeObserverToken = AVPlayerInstance.addPeriodicTimeObserver(forInterval: interval, queue: .main) { time in
            withAnimation {
                guard let currentItemDuration = self.AVPlayerInstance.currentItem?.duration else { return }
                self.currentPosition = formatTime(seconds: time.seconds)
                self.duration = currentItemDuration.seconds
            }
        }
    }
}
