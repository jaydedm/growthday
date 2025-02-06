import AVFoundation
import OSLog
import SwiftUI

class MediaPlayerAnalyticsTracker {
    
    private weak var mediaPlayerModel: MediaPlayerModel?
    
    private var avPlayer: AVQueuePlayer? {
        return mediaPlayerModel?.AVPlayerInstance
    }
    
    private var timeControlStatusObserver: NSKeyValueObservation?
    
    private var isBuffering = false
    private var previousPlaybackPosition: Double = 0.0
    private var isPaused: Bool = false
    private var sessionId: String = UUID().uuidString
    private var bufferDuration: Int = 0
    private var bufferStartTime: TimeInterval?

    private var logger = Logger(subsystem: "MediaPlayerAnalyticsTracker", category: "MediaAnalytics")
    
    init(mediaPlayerModel: MediaPlayerModel) {
        self.mediaPlayerModel = mediaPlayerModel
        setupObservers()
        logger.debug("MediaPlayerAnalyticsTracker initialized.")
    }
    
    deinit {
        tearDown()
    }
    
    func tearDown() {
        timeControlStatusObserver?.invalidate()
        logger.debug("MediaPlayerAnalyticsTracker torn down.")
    }
    
    func reset() {
        isBuffering = false
        previousPlaybackPosition = 0.0
        bufferDuration = 0
        bufferStartTime = nil
        isPaused = false
        sessionId = UUID().uuidString
    }
    
    private func setupObservers() {
        guard let avPlayer = avPlayer else {
            logger.error("No AVPlayer found in MediaPlayerModel.")
            return
        }
        
        timeControlStatusObserver = avPlayer.observe(
            \.timeControlStatus,
             options: [.initial, .new]
        ) { [weak self] _, change in
            guard let self = self else { return }
            let newStatus = change.newValue ?? avPlayer.timeControlStatus
            self.handleTimeControlStatusChange(newStatus)
        }

    }

    private func handleTimeControlStatusChange(_ newStatus: AVPlayer.TimeControlStatus) {
        
        switch newStatus {
        case .waitingToPlayAtSpecifiedRate:
            if !isBuffering {
                isBuffering = true
                bufferStartTime = Date().timeIntervalSince1970
                if let props = self.getPlaybackProperties(eventType: .playbackBufferStarted) {
                    Analytics.track(event: props)
                }
            }
            
        case .playing:
            if isBuffering {
                let bufferEndTime = Date().timeIntervalSince1970
                bufferDuration = Int(bufferEndTime - (bufferStartTime ?? bufferEndTime))
                isBuffering = false
                if let props = self.getPlaybackProperties(eventType: .playbackBufferCompleted) {
                    Analytics.track(event: props)
                }
            }
            
        default:
            break
        }
    }
    
    func trackPlaybackStarted() {
        let playbackStartTime = Date().timeIntervalSince1970
        bufferDuration = Int(playbackStartTime - (bufferStartTime ?? playbackStartTime))
        
        if isPaused {
            trackPlaybackResumed()
        } else {
            if let props = self.getPlaybackProperties(eventType: .playbackStarted) {
                Analytics.track(event: props)
            }
        }
    }
    
    func trackPlaybackPaused() {
        let position = Int(CMTimeGetSeconds(self.avPlayer?.currentTime() ?? .zero))
        let durationSeconds = self.avPlayer?.currentItem?.duration.seconds ?? 0.0
        let totalLength = durationSeconds.isFinite ? Int(durationSeconds) : 0
        
        if position < totalLength {
            if let props = self.getPlaybackProperties(eventType: .playbackPaused) {
                Analytics.track(event: props)
            }
            isPaused = true
        } else {
            trackPlaybackCompleted()
        }
    }
    
    func trackPlaybackResumed() {
        if isPaused {
            if let props = self.getPlaybackProperties(eventType: .playbackResumed) {
                Analytics.track(event: props)
            }
            isPaused = false
        }
    }
    
    func trackPlaybackCompleted() {
        if let props = self.getPlaybackProperties(eventType: .playbackCompleted) {
            Analytics.track(event: props)
        }
    }
    
    func trackPlaybackSeekStarted(from oldPos: Double, to newPos: Double) {
        bufferDuration = 0
        if let props = self.getPlaybackProperties(
            eventType: .playbackSeekStarted,
            seekPosition: Int(newPos),
            positionOverride: Int(oldPos)
        ) {
            Analytics.track(event: props)
        }
    }
    
    func trackPlaybackSeekCompleted(from oldPos: Double, to newPos: Double) {
        let seekEndTime = Date().timeIntervalSince1970
        bufferDuration = Int(seekEndTime - (bufferStartTime ?? seekEndTime))
        
        if let props = self.getPlaybackProperties(
            eventType: .playbackSeekCompleted,
            seekPosition: Int(newPos),
            positionOverride: Int(newPos)
        ) {
            Analytics.track(event: props)
        }
    }
    
    func trackPlaybackInterrupted(error: String) {
        if let props = self.getPlaybackProperties(
            eventType: .playbackInterrupted,
            method: error
        ) {
            Analytics.track(event: props)
        }
    }
    
    private func getPlaybackProperties(
        eventType: MediaPlaybackEventType,
        seekPosition: Int? = nil,
        positionOverride: Int? = nil,
        method: String? = nil
    ) -> PlaybackEvent? {
        guard let currentItem = mediaPlayerModel?.currentItem else { return nil }

        let contentAssetID = (avPlayer?.currentItem?.asset as? AVURLAsset)?.url.absoluteString ?? "unknown"
        
        let currentTimeSeconds = CMTimeGetSeconds(avPlayer?.currentTime() ?? .zero)
        let position = positionOverride ?? (currentTimeSeconds.isFinite ? Int(currentTimeSeconds) : 0)
        
        let totalDurationSeconds = avPlayer?.currentItem?.duration.seconds ?? 0
        let totalLength = totalDurationSeconds.isFinite ? Int(totalDurationSeconds) :
        Int(
            currentItem.duration
        )
        
        var bitrate = 0
        var frameRate = 0
        
        if let currentItem = avPlayer?.currentItem {
            if let logEvent = currentItem.accessLog()?.events.last {
                bitrate = Int(logEvent.indicatedBitrate)
            }
            
            if let videoTrack = currentItem.asset.tracks(withMediaType: .video).first {
                frameRate = Int(videoTrack.nominalFrameRate)
            }
        }
        
        let videoPlayer = currentItem.mediaType.rawValue
        let soundVolume = Int((avPlayer?.volume ?? 1.0) * 100)
        let isFullScreen = mediaPlayerModel?.mode == .landscapeFocused || mediaPlayerModel?.mode == .portraitFocused
        let videoQuality = "\(Int(avPlayer?.currentItem?.presentationSize.width ?? 0))p"
        let isLiveStream = currentItem.liveState == "LIVE"
        let title = currentItem.title ?? mediaPlayerModel?.progress.currentEntity?.title ?? ""
        let entityId = currentItem.entityId ?? mediaPlayerModel?.progress.currentEntity?.id ?? ""
        let entityType = currentItem.entityType?.rawValue ?? mediaPlayerModel?.progress.currentEntity?.entityType.rawValue ?? ""
        
        return PlaybackEvent(
            name: eventType.rawValue,
            sessionId: sessionId,
            contentAssetID: contentAssetID,
            title: title,
            entityId: entityId,
            entityType: entityType,
            position: position,
            seekPosition: seekPosition,
            totalLength: totalLength,
            bitrate: bitrate,
            frameRate: frameRate,
            videoPlayer: videoPlayer,
            sound: soundVolume,
            fullScreen: isFullScreen,
            quality: videoQuality,
            method: method,
            liveStream: isLiveStream,
            playbackDelay: bufferDuration,
            recommendationId: mediaPlayerModel?.currentItem?.recommendationId ?? ""
        )
    }
}
