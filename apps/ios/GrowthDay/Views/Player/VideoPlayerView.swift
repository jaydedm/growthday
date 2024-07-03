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
