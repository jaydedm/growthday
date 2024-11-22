import SwiftUI
import AVKit

struct PlayerSlider: View {
    @Environment(MediaPlayerModel.self) var player
    
    var body: some View {
        if let duration = player.currentItem?.duration {
            Slider(
                value: player.sliderPosition.animation(),
                in: 0...(duration),
                onEditingChanged: { editing in
                    if !editing {
                        player.AVPlayerInstance.seek(
                            to: CMTime(
                                seconds: player.localSliderPosition,
                                preferredTimescale: 600
                            )
                        )
                        
                        DispatchQueue.main.asyncAfter(deadline: .now() + 0.3, execute: {
                            player.isEditing = editing
                        })
                    } else {
                        player.isEditing = editing
                    }
                }
            )
            .frame(height: 8)
            .offset(y: 4)
            .tint(player.currentItem?.entityType == .dailyfire ? .white : .accent)
            .padding(.horizontal, 16)
            .padding(.bottom, player.mode == .landscapeFocused ? 32 : 12)
        }
    }
}
