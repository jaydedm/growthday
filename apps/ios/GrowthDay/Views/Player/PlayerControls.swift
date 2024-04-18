import SwiftUI

struct PlayerControls: View {
    @Environment(MediaPlayerModel.self) private var player
    
    var body: some View {
        VStack {
        
            // Current Time / Duration
            HStack {
                Text(player.currentPosition).font(.caption)
                Spacer()
                Text(formatTime(seconds: player.currentItem?.duration ?? 1)).font(.caption)
            }
            
            // Progress Slider
            if let duration = player.currentItem?.duration {
                Slider(value: player.sliderPosition, in: 0...(duration)).tint(.accent)
            }
            
            // Playback & Share Actions
            HStack {
                Button(action: player.changePlaybackSpeed) {
                    let speed = String(format: "%.2f", player.playbackSpeed)
                    Text(speed).font(.caption).tint(.iconPrimary)
                }
                Spacer()
                Button(action: { player.seekBackward() }) {
                    SwiftUI.Image(systemName: "gobackward.15")
                        .resizable()
                        .scaledToFit()
                        .frame(width: 24, height: 24)
                        .tint(.iconPrimary)
                }
                Spacer()
                Button(action: player.togglePlayPause) {
                    SwiftUI.Image(systemName: player.isPlaying ? "pause.fill" : "play.fill")
                        .resizable()
                        .scaledToFit()
                        .frame(width: 24, height: 24)
                        .tint(.iconPrimary)
                }
                Spacer()
                Button(action: { player.seekForward() }) {
                    SwiftUI.Image(systemName: "goforward.15")
                        .resizable()
                        .scaledToFit()
                        .frame(width: 24, height: 24)
                        .tint(.iconPrimary)
                }
                Spacer()
                SwiftUI.Image(systemName: "square.and.arrow.up")
                    .resizable()
                    .scaledToFit()
                    .frame(width: 24, height: 24)
                    .onTapGesture {
                        print("Share this video")
                    }
            }

        }.padding([.leading, .trailing], 16)
    }
}
