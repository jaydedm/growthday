import Foundation
import MediaPlayer

/// Extension to expose player functionality to the lock screen and AirPlay
/// Guide for becoming a "Now Playable" app: https://developer.apple.com/documentation/mediaplayer/becoming_a_now_playable_app
/// WWDC Reference: https://developer.apple.com/videos/play/wwdc2019/501
extension MediaPlayerModel {
    
    /// Initializes Remote UI based on the current AVPlayerItem
    /// Should be called when a new playerItem has been added to the player and the status is `.ready`
    func createNowPlayingInfo() {
        guard let image = UIImage(named: "AppIcon") else { return }
        guard let duration = self.AVPlayerInstance.currentItem?.duration, duration.seconds.isFinite else { return }
        let currentTime = self.currentTimeInSeconds()
        guard let title = self.currentItem?.title else { return }
        let artwork = MPMediaItemArtwork(boundsSize: image.size) { size in
            return image
        }

        var nowPlayingInfo: [String: Any] = [
            MPMediaItemPropertyTitle: title,
            MPMediaItemPropertyPlaybackDuration: duration.seconds,
            MPNowPlayingInfoPropertyElapsedPlaybackTime: currentTime,
            MPNowPlayingInfoPropertyPlaybackRate: 1.0,
            MPMediaItemPropertyArtwork: artwork
        ]

        MPNowPlayingInfoCenter.default().nowPlayingInfo = nowPlayingInfo
    }
    
    /// Updates Remote controls with values from the player.
    /// Should not be called on interval, but when AVPlayerItems change,
    /// as well as when the playback state is toggled or seeked.
    func updateNowPlayingInfo() {
        let nowPlayingInfoCenter = MPNowPlayingInfoCenter.default()
        var nowPlayingInfo = nowPlayingInfoCenter.nowPlayingInfo ?? [String: Any]()
        
        guard let duration = self.AVPlayerInstance.currentItem?.duration, duration.seconds.isFinite else { return }
        let currentTime = self.currentTimeInSeconds()
        
        nowPlayingInfo[MPMediaItemPropertyTitle] = self.currentItem?.title
        nowPlayingInfo[MPMediaItemPropertyPlaybackDuration] = duration.seconds
        nowPlayingInfo[MPNowPlayingInfoPropertyElapsedPlaybackTime] = currentTime
    }
    
    /// Handles events fired by the lock screen or AirPlay UI buttons
    func setUpRemoteTransportControls() {
        let commandCenter = MPRemoteCommandCenter.shared()
        MPRemoteCommandCenter.shared().skipForwardCommand.preferredIntervals = [15.0]
        MPRemoteCommandCenter.shared().skipBackwardCommand.preferredIntervals = [15.0]
        
        commandCenter.playCommand.addTarget {event in
            if self.AVPlayerInstance.rate == 0.0 {
                self.play()
                self.updateNowPlayingInfo()
                return .success
            }
            return .commandFailed
        }
        
        commandCenter.pauseCommand.addTarget {event in
            self.pause()
            self.updateNowPlayingInfo()
            return .success
        }
        
        commandCenter.togglePlayPauseCommand.addTarget {event in
            if self.isPlaying {
                self.pause()
            } else {
                self.play()
            }
            self.updateNowPlayingInfo()
            return .success
        }
        
        commandCenter.skipForwardCommand.addTarget {event in
            self.seekForward()
            return .success
        }
        
        commandCenter.skipBackwardCommand.addTarget {event in
            self.seekBackward()
            return .success
        }
    }
}
