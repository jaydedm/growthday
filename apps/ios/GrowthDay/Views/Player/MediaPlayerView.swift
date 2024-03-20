import SwiftUI

struct MediaPlayerView: View {
    @Environment(MediaPlayerModel.self) private var player
    
    var body: some View {
        if (!player.isVisible) { EmptyView() } else {
            Spacer()
            
            VStack(alignment: .center) {
                PlayerTopNavigation().zIndex(2.0)
                VideoPlayerView()
                // @Todo allow scrollable content (notes & chat) to be passed through here...
                
                if (!player.isMinimized) {
                    Spacer()
                }
            }.frame(maxHeight: player.isMinimized ? 72 : .infinity)
                .background(.backgroundSecondary)
                .clipped()
                .transition(.asymmetric(insertion: .push(from: .bottom), removal: .push(from: .top)))
        }
    }
}

struct PlayerTopNavigation: View {
    @Environment(MediaPlayerModel.self) private var player
    
    var body: some View {
        if (player.isMinimized) { EmptyView() } else {
            HStack {
                Button(action: { withAnimation { player.isMinimized = true } }) {
                    SwiftUI.Image(systemName: "chevron.down").tint(.iconPrimary)
                }.padding(.trailing, 8)
                
                Text("GrowthDay LA - Live").font(.title2).bold()
                
                Spacer()
                
                Button(action: {
                    withAnimation {
                        player.pause()
                        player.isVisible = false
                        player.isMinimized = false
                    }
                }) {
                    SwiftUI.Image(systemName: "xmark").tint(.iconPrimary)
                }
            }.padding([.leading, .trailing], 16)
                .padding([.top, .bottom], 20)
        }
        
    }
}
