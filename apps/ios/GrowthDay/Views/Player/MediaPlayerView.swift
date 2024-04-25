import SwiftUI

struct MediaPlayerView: View {
    @Environment(MediaPlayerModel.self) private var player
    
    var body: some View {
        if (player.mode == .hidden) { EmptyView() } else {
            Spacer()
            
            VStack(alignment: .center) {
                PlayerTopNavigation().zIndex(2.0)
                VideoPlayerView()
                // @Todo allow scrollable content (notes & chat) to be passed through here...
                
                if (player.mode == .inline) {
                    Spacer()
                }
            }
            .zIndex(1000)
            .frame(maxHeight: player.mode == .minimized ? 72 : .infinity)
            .background(.backgroundSecondary)
            .clipped()
            .offset(y: player.mode == .minimized ? -70 : 0)
            .transition(.asymmetric(insertion: .push(from: .bottom), removal: .push(from: .top)))
        }
    }
}

struct PlayerTopNavigation: View {
    @Environment(MediaPlayerModel.self) private var player
    
    var body: some View {
        if (player.mode == .minimized) { EmptyView() } else {
            HStack {
                Button(action: { withAnimation { player.mode = .minimized } }) {
                    SwiftUI.Image(systemName: "chevron.down").tint(.iconPrimary)
                }.padding(.trailing, 8)
                
                Spacer()
                
                Button(action: {
                    withAnimation {
                        player.pause()
                        player.mode = .hidden
                    }
                }) {
                    SwiftUI.Image(systemName: "xmark").tint(.iconPrimary)
                }
            }.padding([.leading, .trailing], 16)
                .padding([.top, .bottom], 20)
        }
        
    }
}
