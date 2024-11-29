import SwiftUI

struct PlayerBottomControls: View {
    @Environment(MediaPlayerModel.self) var player
    @Environment(MediaPlayerViewState.self) var viewState

    var isLiveEvent: Bool {
       return player.currentItem?.entityType == .event && player.currentItem?.liveState == EntityLiveState.live.rawValue
    }

    func toggleFullscreen() {
        if player.mode == .portrait {
            withAnimation {
                player.mode = .portraitFocused
            }
        } else {
            withAnimation {
                player.mode = .portrait
            }
        }
    }

    var body: some View {
        if player.mode == .minimized { EmptyView() }
        else if player.currentItem?.mediaType == .text {
            VStack {
                Spacer()
                HStack {
                    Spacer()
                    Button(action: toggleFullscreen) {
                        SwiftUI.Image(systemName: "viewfinder")
                            .resizable()
                            .scaledToFit()
                            .frame(width: 20, height: 20)
                            .fontWeight(.thin)
                            .tint(.iconPrimary)
                    }
                }
                .padding(.horizontal, 16)
            }
            .padding(.vertical, 8)
            .zIndex(10)
        } else {
            VStack {
                Spacer()
                HStack {
                    if isLiveEvent {
                        HStack(spacing:16){
                           HStack(spacing: 4) {
                               Circle()
                                   .fill(.white)
                                   .frame(width: 8, height: 8)
                               
                               Text("LIVE")
                                   .foregroundColor(.white)
                                   .typography(.caption)
                           }
                           .padding(.horizontal, 12)
                           .padding(.vertical, 6)
                           .background(Color.red)
                           .cornerRadius(10)
                            PlayerViewerCount()
                        }
                    } else {
                        Text(
                            Formatters.toPlaybackTime(seconds: player.sliderPosition.wrappedValue)
                        )
                        Text("/")
                            .foregroundStyle(.white.opacity(0.5))

                        if let duration = player.currentItem?.duration {
                            Text(Formatters.toPlaybackTime(seconds: duration))
                                .foregroundStyle(.white.opacity(0.5))
                        }
                    }
                    
                    Spacer()
                    
                    if player.currentItem?.mediaType != .text {
                        AirPlayButton()
                            .frame(width: 24, height: 24)
                            .tint(.white)
                            .padding(.trailing, 20)
                    }
                    
                    if !isLiveEvent {
                        Button(action: { viewState.isShowingSettings.toggle() }) {
                            SwiftUI.Image(systemName: "gearshape")
                                .resizable()
                                .scaledToFit()
                                .frame(width: 20, height: 20)
                                .fontWeight(.thin)
                                .padding(.trailing, 20)
                                .tint(.iconPrimary)
                        }
                    }
                    
                    if player.mode != .landscapeFocused{
                        Button(action: toggleFullscreen) {
                            SwiftUI.Image(systemName: "viewfinder")
                                .resizable()
                                .scaledToFit()
                                .frame(width: 20, height: 20)
                                .fontWeight(.thin)
                                .tint(.iconPrimary)
                        }
                    }
                }
                .padding(.horizontal, 16)
                .typography(.caption)

                PlayerSlider()

                if player.currentItem?.entityType == .dailyfire, let description = player.currentItem?.description {
                    VStack {
                        Spacer()
                        RichTextReaderView(
                            Binding(
                                get: { description },
                                set: { _ in }
                            ),
                            foregroundColor: .white,
                            linkColor: .white
                        )
                        .frame(maxHeight: 18)
                        Spacer()
                    }
                    .frame(width: UIScreen.main.bounds.width, height: viewState.dailyFireCTAHeight)
                    .background(.ultraThinMaterial.opacity(0.6))
                }
            }
            .zIndex(10)
            .onAppear(perform: {
                let progressCircleConfig = UIImage.SymbolConfiguration(scale: .small)
                let thumbImage = UIImage(systemName: "circle.fill", withConfiguration: progressCircleConfig)
                UISlider.appearance().setThumbImage(thumbImage, for: .normal)
            })
        }
    }
}
