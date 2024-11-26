import Foundation
import MediaPlayer

/// Extension to expose player functionality to the lock screen and AirPlay
/// Guide for becoming a "Now Playable" app: https://developer.apple.com/documentation/mediaplayer/becoming_a_now_playable_app
/// WWDC Reference: https://developer.apple.com/videos/play/wwdc2019/501
extension MediaPlayerModel {
    
    /// Initializes Remote UI based on the current AVPlayerItem
    func createNowPlayingInfo() {
        guard let _currentItem = self.AVPlayerInstance.currentItem else { return }
        guard _currentItem.status == .readyToPlay else { return }
        
        let nowPlayingInfoCenter = MPNowPlayingInfoCenter.default()
        var nowPlayingInfo = [String: Any]()
        
        let image = UIImage(named: "GrowthDayOrangLogo")!
        
        nowPlayingInfo[MPMediaItemPropertyTitle] = getTitle()
        nowPlayingInfo[MPMediaItemPropertyAlbumArtist] = getSubtitle()
        nowPlayingInfo[MPNowPlayingInfoPropertyMediaType] = self.currentItem?.mediaType
        nowPlayingInfo[MPMediaItemPropertyPlaybackDuration] = _currentItem.duration.seconds
        nowPlayingInfo[MPMediaItemPropertyArtwork] = MPMediaItemArtwork(boundsSize: image.size) { _ in image }
        nowPlayingInfo[MPNowPlayingInfoPropertyElapsedPlaybackTime] = currentTimeInSeconds()
        nowPlayingInfo[MPNowPlayingInfoPropertyPlaybackRate] = AVPlayerInstance.rate
        nowPlayingInfo[MPNowPlayingInfoPropertyDefaultPlaybackRate] = 1.0
        
        nowPlayingInfoCenter.nowPlayingInfo = nowPlayingInfo
    }
    
    /// Updates Remote controls with values from the player
    func updateNowPlayingInfo() {
        let nowPlayingInfoCenter = MPNowPlayingInfoCenter.default()
        var nowPlayingInfo = nowPlayingInfoCenter.nowPlayingInfo ?? [String: Any]()
        
        guard let duration = self.AVPlayerInstance.currentItem?.duration,
              duration.seconds.isFinite else { return }
        
        nowPlayingInfo[MPNowPlayingInfoPropertyElapsedPlaybackTime] = currentTimeInSeconds()
        nowPlayingInfo[MPNowPlayingInfoPropertyPlaybackRate] = AVPlayerInstance.rate
        nowPlayingInfo[MPMediaItemPropertyPlaybackDuration] = duration.seconds
        
        // Update speed if changed
        if speed != 1.0 {
            nowPlayingInfoCenter.nowPlayingInfo?[MPNowPlayingInfoPropertyDefaultPlaybackRate] = speed
        }
        
        nowPlayingInfoCenter.nowPlayingInfo = nowPlayingInfo
    }
    
    /// Handles events fired by the lock screen or AirPlay UI buttons
    @MainActor
    func setUpRemoteTransportControls() {
        let commandCenter = MPRemoteCommandCenter.shared()
        
        // Remove any existing handlers
        commandCenter.playCommand.removeTarget(nil)
        commandCenter.pauseCommand.removeTarget(nil)
        commandCenter.togglePlayPauseCommand.removeTarget(nil)
        commandCenter.skipForwardCommand.removeTarget(nil)
        commandCenter.skipBackwardCommand.removeTarget(nil)
        commandCenter.changePlaybackPositionCommand.removeTarget(nil)
        
        // Configure skip intervals
        commandCenter.skipForwardCommand.preferredIntervals = [15.0]
        commandCenter.skipBackwardCommand.preferredIntervals = [15.0]
        
        commandCenter.playCommand.isEnabled = true
        commandCenter.pauseCommand.isEnabled = true
        commandCenter.togglePlayPauseCommand.isEnabled = true
        commandCenter.skipForwardCommand.isEnabled = true
        commandCenter.skipBackwardCommand.isEnabled = true
        commandCenter.changePlaybackPositionCommand.isEnabled = true
        
        // Add command handlers
        commandCenter.playCommand.addTarget { [weak self] _ in
            Task { @MainActor in
                self?.play()
            }
            return .success
        }
        
        commandCenter.pauseCommand.addTarget { [weak self] _ in
            Task { @MainActor in
                self?.pause()
            }
            return .success
        }
        
        commandCenter.togglePlayPauseCommand.addTarget { [weak self] _ in
            Task { @MainActor in
                self?.togglePlayPause()
            }
            return .success
        }
        
        commandCenter.skipForwardCommand.addTarget { [weak self] _ in
            self?.seekForward()
            return .success
        }
        
        commandCenter.skipBackwardCommand.addTarget { [weak self] _ in
            self?.seekBackward()
            return .success
        }
        
        commandCenter.changePlaybackPositionCommand.addTarget { [weak self] event in
            guard let event = event as? MPChangePlaybackPositionCommandEvent else { return .commandFailed }
            let time = CMTime(seconds: event.positionTime, preferredTimescale: 600)
            self?.AVPlayerInstance.seek(to: time)
            self?.updateNowPlayingInfo()
            return .success
        }
    }
    
    func getTitle() -> String {
        if currentItem?.entityType == .dailyfire {
            return "Your Daily 🔥"
        } else {
            return currentItem?.title ?? ""
        }
    }
    
    func getSubtitle() -> String {
        if currentItem?.entityType == .dailyfire {
            return currentItem?.title ?? ""
        } else {
            return ""
        }
    }
}
