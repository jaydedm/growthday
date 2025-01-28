import SwiftUI
import Kingfisher

struct MediaPlayerView: View {
    @Environment(MediaPlayerModel.self) private var player
    @Environment(\.safeAreaInsets) private var safeAreaInsets
    @State private var viewState = MediaPlayerViewState()

    var body: some View {
        GeometryReader { geometry in
            // Background for Focused Modes
            ZStack {
                PlayerContainer {
                    ZStack {
                        Group {
                            Rectangle()
                                .fill(.black.opacity(player.currentItem?.entityType == EntityType.dailyfire ? 0 : 0.6))
                                .frame(
                                    width: viewState.playerViewDimensions.width,
                                    height: viewState.playerViewDimensions.height
                                )
                                .offset(x: viewState.playerViewOffset.width)
                                .zIndex(4)

                            PlayerTopControls()
                                .zIndex(5)

                            if player.currentItem?.mediaType != .text {
                                PlayerControls()
                                    .zIndex(5)
                            }

                            PlayerBottomControls()
                                .zIndex(5)

                        }
                        .opacity(player.currentItem?.entityType == .dailyfire || viewState.isShowingControls ? 1 : 0)

                        if player.currentItem?.entityType == .dailyfire && player.mode == .minimized {
                            HStack {
                                Text("🔥")
                                Spacer()
                            }
                            .padding(.leading, 24)
                        }

                        if player.currentItem?.entityType == .dailyfire && player.mode != .minimized {
                            DailyFireBackground()
                                .ignoresSafeArea(edges: .top)
                                .zIndex(3)
                        }

                        if player.currentItem?.mediaType != .text && player.currentItem?.entityType != .dailyfire &&  player.currentItem?.mediaType != .audio {
                            VideoPlayerView()
                                .zIndex(2)
                        }

                        if (player.currentItem?.mediaType == .text || player.currentItem?.mediaType == .audio) && player.mode != .minimized {
                          if let image = player.currentItem?.image, let url = URL(string: image) {
                            KFImage(url)
                              .resizable()
                              .placeholder {
                                ProgressView()
                              }
                              .aspectRatio(contentMode: .fill)
                              .zIndex(3)
                          } else if let image = player.progress.course?.images?.first, let url = URL(
                            string: image?.url ?? "") {
                              KFImage(url)
                                  .resizable()
                                  .placeholder {
                                      ProgressView()
                                  }
                                  .aspectRatio(contentMode: .fill)
                                  .zIndex(3)
                          }
                        }

                        BrickedContentOverlay()
                            .zIndex(6)

                        MiniplayerControls()
                            .zIndex(1)
                    }
                }
                .zIndex(3)
                .frame(
                    width: viewState.playerContainerDimensions.width,
                    height: viewState.playerContainerDimensions.height
                )
                .background(.background.opacity(player.mode == .minimized ? 1 : 0))
                .offset(
                    x: viewState.playerContainerOffset.width,
                    y: viewState.playerContainerOffset.height
                )

                /// Player Details
                ZStack(alignment: .top) {
                    VStack {
                        if !player.errorMessage.isEmpty {
                           Text(player.errorMessage)
                                .typography(.bodySmall)
                                .foregroundStyle(.red)
                        }
                        if player.currentItem?.entityType == .event {
                            EventLiveStateView()
                        }
                        PlayerSettings()
                        MediaDetails()
                        MediaActionsTabView()
                    }
                }
                .zIndex(3)
                .frame(
                    width: viewState.detailsContainerDimensions.width,
                    height: viewState.detailsContainerDimensions.height
                )
                .background(.background)
                .offset(
                    x: viewState.detailsContainerOffset.width,
                    y: viewState.detailsContainerOffset.height
                )
            }
            .statusBarHidden(false)
            .ignoresSafeArea(edges: .top)
            .environment(viewState)
            .frame(
                width: viewState.safeAreaDimensions.width,
                height: viewState.safeAreaDimensions.height
            )
            .onAppear(perform: {
                viewState.safeAreaDimensions = geometry.size
                viewState.safeAreaInsets = safeAreaInsets
                viewState.updateMode(playerMode: player.mode)
            })
            .onRotate { newOrientation in
                viewState.orientation = newOrientation
                if newOrientation == .portraitUpsideDown {
                    player.mode = .portraitFocused
                } else if newOrientation.isLandscape {
                    player.mode = .landscapeFocused
                } else if newOrientation.isPortrait && player.mode == .landscapeFocused {
                    player.mode = .portraitFocused
                }
            }
            .onChange(of: player.mode) {
                viewState.safeAreaDimensions = geometry.size
                viewState.updateMode(playerMode: player.mode, currentItem: player.currentItem)
                if player.mode == .portrait && viewState.orientation.isLandscape {
                    player.mode = .landscapeFocused
                }
            }
            .onChange(of: player.currentItem?.mediaType) {
                if player.currentItem?.mediaType == .text {
                    viewState.activeTab = .outline
                }
            }
            .onChange(of: player.currentItem?.mediaType) {
                if player.currentItem?.mediaType == .text ||  player.currentItem?.mediaType == .audio {
                    player.mode = .portrait
                }
            }
            .onChange(of: player.currentItem?.entityType) {
                if player.currentItem?.entityType == .event
                    && (player.currentItem?.liveState == EntityLiveState.live.rawValue ||
                        player.currentItem?.liveState == EntityLiveState.onDemand.rawValue ||
                        player.currentItem?.liveState == EntityLiveState.ended.rawValue) {
                    viewState.activeTab = .chats
                }
            }
            .onChange(of: player.mode) {
                if  player.mode  == .portrait && player.currentItem?.entityType == .event
                    && (player.currentItem?.liveState == EntityLiveState.live.rawValue ||
                        player.currentItem?.liveState == EntityLiveState.onDemand.rawValue ||
                        player.currentItem?.liveState == EntityLiveState.ended.rawValue) {
                    viewState.activeTab = .chats
                }
            }
            .background {
                var backgroundOpacity: Double {
                    player.mode == .minimized || player.mode == .hidden ? 0 : 1
                }

                Rectangle()
                    .fill(Color.black)
                    .ignoresSafeArea(.all)
                    .frame(width: UIScreen.main.bounds.width, height: UIScreen.main.bounds.height)
                    .opacity(backgroundOpacity)
            }
            .opacity(player.mode == .hidden ? 0 : 1)
        }
    }
}

struct IncreaseMediaActionSpaceKey: EnvironmentKey {
    static let defaultValue: Binding<Bool>? = nil
}

extension EnvironmentValues {
    var increaseMediaActionSpace: Binding<Bool>? {
        get { self[IncreaseMediaActionSpaceKey.self] }
        set { self[IncreaseMediaActionSpaceKey.self] = newValue }
    }
}

#Preview {
    MediaPlayerView().environment(MediaPlayerModel())
}
