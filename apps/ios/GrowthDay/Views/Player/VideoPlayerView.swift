import SwiftUI
import AVKit
import AVFoundation
import Combine

struct VideoPlayerView: View {
    @Environment(MediaPlayerModel.self) private var player
    @Environment(MediaPlayerViewState.self) private var playerViewState
    @State var lastTap: Date?
    
    var body: some View {
        AVPlayerView()
            .frame(width: playerViewState.playerViewDimensions.width, height: playerViewState.playerViewDimensions.height)
            .offset(x: playerViewState.playerViewOffset.width, y: playerViewState.playerViewOffset.height)
    }
}



func formatTime(seconds: Double) -> String {
    if (seconds.isNaN || seconds.isInfinite) { return "00:00" }
    let hours = floor(seconds / 3600)
    let minutes = floor(seconds / 60).truncatingRemainder(dividingBy: 60)
    let _seconds = seconds.truncatingRemainder(dividingBy: 60)
    
    if (hours > 0) {
        return String(format: "%02d:%02d:%02d", Int(hours), Int(minutes), Int(_seconds))
    }
    
    return String(format: "%02d:%02d", Int(minutes), Int(_seconds))
}
