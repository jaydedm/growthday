import SwiftUI

struct PlayerControls: View {
    @Environment(MediaPlayerModel.self) private var player
    @Environment(MediaPlayerViewState.self) private var viewState
    var isLiveEvent: Bool {
       return player.currentItem?.entityType == .event && player.currentItem?.liveState == EntityLiveState.live.rawValue
    }
    var body: some View {
        if player.mode == .minimized { EmptyView() } else {
            Group {
               VStack {
                   HStack {
                       Spacer()
                       if !isLiveEvent {
                       Button(action: { player.seekBackward() }) {
                           SwiftUI.Image(systemName: "gobackward.15")
                               .resizable()
                               .scaledToFit()
                               .frame(width: 32, height: 32)
                               .tint(.iconPrimary)
                       }
                       Spacer()
                       }

                       Button(action: player.togglePlayPause) {
                           SwiftUI.Image(systemName: player.isPlaying ? "pause.fill" : "play.fill")
                               .resizable()
                               .scaledToFit()
                               .frame(width: 40, height: 40)
                               .tint(.iconPrimary)
                       }
                       Spacer()
                       if !isLiveEvent {
                       Button(action: { player.seekForward() }) {
                           SwiftUI.Image(systemName: "goforward.15")
                               .resizable()
                               .scaledToFit()
                               .frame(width: 32, height: 32)
                               .tint(.iconPrimary)
                       }
                       Spacer()
                       }
                   }.padding(.bottom, player.currentItem?.entityType == .dailyfire ? 56 : 16)
               }
               .foregroundStyle(.white)
               .padding([.leading, .trailing], 16)
           }.opacity(viewState.isShowingControls || player.currentItem?.entityType == .dailyfire ? 1 : 0)
        }
    }
}
