import SwiftUI

struct MiniplayerControls: View {
    @Environment(MediaPlayerModel.self) private var player

    var body: some View {
        HStack {
            /// Adjust for whether the DF icon or video player is showing in miniplayer
            if player.currentItem?.mediaType == .text || player.currentItem?.mediaType == .audio || player.currentItem?.entityType == .dailyfire {
                Spacer(minLength: 16)
            } else {
                Spacer(minLength: 128)
            }

            VStack(alignment: .leading) {
                if player.currentItem?.entityType == .dailyfire {
                    Text("Daily Fire")
                        .typography(.heading6)
                        .foregroundStyle(.textPrimary)
                }
                if let title = player.currentItem?.title {
                    Text(title)
                        .typography(.caption)
                        .foregroundStyle(.textPrimary)
                }
            }
            .padding([.leading, .trailing], 8)
            .padding([.top, .bottom], 20)

            Spacer()

            if player.currentItem?.mediaType != .text {
                Button(action: player.togglePlayPause) {
                    SwiftUI.Image(systemName: player.isPlaying ? "pause.fill" : "play.fill")
                        .frame(width: 16, height: 16)
                        .foregroundStyle(.iconPrimary)
                        .tint(.iconPrimary)
                }
                .padding([.trailing, .leading], 12)

            }

            Button(action: {
                player.reset()
            }) {
                SwiftUI.Image(systemName: "xmark")
                    .frame(width: 16, height: 16)
                    .foregroundStyle(.iconPrimary)
            }
            .padding([.trailing, .leading], 12)
        }
        .background {
            if player.currentItem?.entityType == .dailyfire {
                ZStack {
                     VStack {
                        Spacer()
                        
                        if let duration = player.currentItem?.duration {
                            ProgressView(value: player.sliderPosition.wrappedValue, total: duration)
                                .progressViewStyle(MiniPlayerProgressViewStyle())
                        }
                    }
                }                
            }
        }
    }
}

struct MiniPlayerProgressViewStyle: ProgressViewStyle {
    func makeBody(configuration: Configuration) -> some View {
        ProgressView(configuration)
            .frame(height: 2)
            .background(.neutral300)
            .tint(.dailyFireDarkOrange)
            .clipped()
    }
}
