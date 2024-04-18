import SwiftUI
import AVKit
import AVFoundation
import Combine

struct VideoPlayerView: View {
    @Environment(MediaPlayerModel.self) private var player
    @State var lastTap: Date?
    @State var isShowingDescription = false
    var YOffset: Double {
        player.isMinimized ? 0 : 72
    }
    var width: CGFloat {
        player.isMinimized ? 128 : UIScreen.main.bounds.width
    }
    var height: CGFloat  {
        player.isMinimized ? 72 : UIScreen.main.bounds.width * (9/16)
    }
    
    var body: some View {
        VStack {
            HStack {
                AVPlayerView()
                    .frame(width: width, height: height).onTapGesture { tapLocation in
                        if (player.isMinimized) {
                            withAnimation {
                                player.isMinimized = false
                            }
                        } else {
                            let now = Date()
                            guard (lastTap != nil) else { return lastTap = now }
                            let userTappedRightSideOfVideo = tapLocation.x > 200
                            let isDoubleTap = now.timeIntervalSince(lastTap!) < 0.3
                            
                            if (isDoubleTap) {
                                if (userTappedRightSideOfVideo) {
                                    player.seekForward()
                                } else {
                                    player.seekBackward()
                                }
                            }
                            
                            lastTap = now
                        }
                    }
                
                // MiniPlayer Controls
                if (player.isMinimized) {
                    VStack(alignment: .leading) {
                        if let title = player.currentItem?.title {
                            Text(title)
                                .font(.caption)
                                .bold()
                        }
                    }.padding([.leading, .trailing], 8)
                        .padding([.top, .bottom], 20)
                        .onTapGesture {
                            withAnimation {
                                player.isMinimized = false
                            }
                        }
                    Spacer()
                    Button(action: player.togglePlayPause) {
                        SwiftUI.Image(systemName: player.isPlaying ? "pause.fill" : "play.fill")
                            .resizable()
                            .scaledToFit()
                            .frame(width: 16, height: 16)
                            .tint(.iconPrimary)
                    }.padding([.trailing, .leading], 12)
                    Button(action: {
                        player.pause()
                        player.isVisible = false
                        player.isMinimized = false
                    }) {
                        SwiftUI.Image(systemName: "xmark")
                            .resizable()
                            .scaledToFit()
                            .frame(width: 16, height: 16)
                            .tint(.iconPrimary)
                    }.padding([.trailing, .leading], 12)
                }
            }
            
            if (!player.isMinimized) {
                HStack {
                    VStack(alignment: .leading) {
                        if let title = player.currentItem?.title {
                            Text(title)
                                .font(.title3)
                                .bold()
                        }
                        
                        if let description = player.currentItem?.description {
                            Text(.init(description))
                                    .frame(height: 20)
                                    .truncationMode(.tail)
                                    .typography(.caption)
                            Button("Read More") {
                                isShowingDescription.toggle()
                            }
                            .typography(.caption)
                            .sheet(isPresented: $isShowingDescription) {
                                VStack(alignment: .leading) {
                                    Spacer()
                                    Text("About")
                                        .typography(.heading3)
                                        .padding([.leading, .trailing], 16)
                                        .padding([.top], 16)
                                
                                    ScrollView {
                                        Text(.init(description))
                                            .typography(.caption)
                                            .padding([.leading, .trailing], 16)
                                    }
                                }
                                .presentationDetents([.medium])
                                .presentationDragIndicator(.visible)
                            }
                        }
                    }.padding([.leading, .trailing], 16)
                        .padding([.top, .bottom], 20)
                    Spacer()
                }
                PlayerControls()
            }
        }
            .onRotate { newOrientation in
                player.orientation = newOrientation
            }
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
