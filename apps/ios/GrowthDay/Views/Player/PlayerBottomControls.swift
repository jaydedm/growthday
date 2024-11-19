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
                            PlayerCurrentTime(currentTime: Formatters.toPlaybackTime(seconds: player.currentPosition))
                            PlayerViewerCount()
                        }
                    }else{
                        Text(
                            Formatters.toPlaybackTime(seconds: player.currentPosition)
                        )
                        Text("/")
                            .foregroundStyle(.white.opacity(0.5))

                        if let duration = player.currentItem?.duration {
                            Text(Formatters.toPlaybackTime(seconds: duration))
                                .foregroundStyle(.white.opacity(0.5))
                        }
                    }
                    Spacer()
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
                .typography(.caption)

                if let duration = player.currentItem?.duration {
                    Slider(value: player.sliderPosition, in: 0...(duration))
                        .frame(height: 8)
                        .offset(y: 4)
                        .tint(player.currentItem?.entityType == .dailyfire ? .white : .accent)
                        .padding(.horizontal, 16)
                        .padding(.bottom, player.mode == .landscapeFocused ? 32 : 12)
                }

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
