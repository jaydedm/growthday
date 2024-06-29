import SwiftUI

struct MediaPlayerView: View {
    @Environment(MediaPlayerModel.self) private var player
    @State private var viewState = MediaPlayerViewState()
    @State private var increaseMediaActionSpace: Bool = false

    var body: some View {
        GeometryReader { geometry in
            ZStack {

                // Background for Focused Modes
                Rectangle()
                    .fill(.black)
                    .ignoresSafeArea(.all)
                    .frame(width: UIScreen.main.bounds.width, height: UIScreen.main.bounds.height)
                    .opacity(
                        player.mode == .landscapeFocused ||
                        player.mode == .portraitFocused ? 1 : 0
                    )
                    .offset(y: 10)
                    .zIndex(2)

                PlayerContainer {
                    Group {
                        Rectangle()
                            .fill(.black.opacity(0.6))
                            .frame(
                                width: viewState.playerViewDimensions.width,
                                height: viewState.playerViewDimensions.height
                            )
                            .offset(x: viewState.playerViewOffset.width)
                            .zIndex(3)

                        PlayerTopControls()
                            .zIndex(4)

                        PlayerControls()
                            .zIndex(4)

                        PlayerBottomControls()
                            .zIndex(4)
                    }.opacity(viewState.isShowingControls ? 1 : 0)

                    VideoPlayerView()
                        .zIndex(2)

                    MiniplayerControls()
                        .zIndex(1)
                }

                // Notes and comments
                DetailsContainer {
                    if increaseMediaActionSpace == false {
                        MediaDetails()
                    }
                    MediaActionsTabView()
                    Spacer()
                }
            }
            .environment(\.increaseMediaActionSpace, $increaseMediaActionSpace)
            .environment(viewState)
            .frame(
                width: viewState.safeAreaDimensions.width,
                height: viewState.safeAreaDimensions.height
            )
            .ignoresSafeArea(increaseMediaActionSpace == true ? .all : [])
            .onAppear(perform: {
                viewState.safeAreaDimensions = geometry.size
                viewState.updateMode(playerMode: player.mode)
            })
            .onRotate { newOrientation in
                guard player.mode == .portraitFocused || player.mode == .landscapeFocused else { return }
                if newOrientation.isLandscape {
                    player.mode = .landscapeFocused
                }

                if newOrientation.isPortrait {
                    player.mode = .portraitFocused
                }
            }
            .onChange(of: player.mode) {
                viewState.safeAreaDimensions = geometry.size
                viewState.updateMode(playerMode: player.mode)
            }
            .transition(.move(edge: .bottom))
        }
    }
}

struct PlayerTopControls: View {
    @Environment(MediaPlayerModel.self) private var player
    private var socialProofModel = SocialProofModel()

    var body: some View {
        if (player.mode == .minimized) { EmptyView() } else {
            VStack {
                HStack {
                    Button(action: {
                        withAnimation {
                            player.mode = .minimized
                        }
                    }) {
                        SwiftUI.Image(systemName: "chevron.down").tint(.iconPrimary)
                    }.zIndex(10)

                    Spacer()

                    if let shareUrl = player.currentItem?.shareUrl, let entityId = player.currentItem?.entityId
                    {
                        ShareLink(item: URL(string: shareUrl)!, preview: SharePreview(player.currentItem?.title ?? shareUrl, image: SwiftUI.Image("GrowthDayOrangLogo"))) {
                            ShareIcon()
                                .stroke(.white)
                                .frame(width: 24, height: 24)
                                .padding(.trailing, 20)
                        }.simultaneousGesture(TapGesture().onEnded {
                            handleShareIconTapped(entityId: entityId)
                        })
                    }

                    Button(action: {
                        withAnimation {
                            player.pause()
                            player.mode = .hidden
                        }
                    }) {
                        SwiftUI.Image(systemName: "xmark").tint(.iconPrimary)
                    }
                }
                .foregroundStyle(.white)
                .padding([.leading, .trailing], 16)
                .padding([.top, .bottom], 12)
                Spacer()
            }
        }

    }

    func handleShareIconTapped(entityId: String) {
        Analytics.track(event: Click(
            id: entityId,
            type: .button,
            name: "Share"
        ))
        Task {
            await socialProofModel.incrementShareCount(parentId: entityId)
        }
    }
}

struct PlayerBottomControls: View {
    @Environment(MediaPlayerModel.self) var player
    @Environment(MediaPlayerViewState.self) var viewState
    @State var isShowingSettings = false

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
        if player.mode == .minimized { EmptyView() } else {
            VStack {
                Spacer()
                HStack {
                    Text(formatTime(seconds: player.currentPosition))
                    Text("/")
                        .foregroundStyle(.white.opacity(0.5))

                    Text(formatTime(seconds: player.currentItem?.duration ?? 1))
                        .foregroundStyle(.white.opacity(0.5))
                    Spacer()

                    Button(action: { isShowingSettings.toggle() }) {
                        SwiftUI.Image(systemName: "gearshape")
                            .resizable()
                            .scaledToFit()
                            .frame(width: 20, height: 20)
                            .fontWeight(.thin)
                            .padding(.trailing, 20)
                            .tint(.iconPrimary)
                    }.sheet(isPresented: $isShowingSettings) {
                        List {
                            Picker("Playback Speed", selection: player.playbackSpeed) {
                                Text("0.5").tag(0.5 as Float)
                                Text("Normal").tag(1.0 as Float)
                                Text("1.25").tag(1.25 as Float)
                                Text("1.5").tag(1.5 as Float)
                                Text("2.0").tag(2.0 as Float)
                            }
                            .typography(.bodySmall)
                            .foregroundStyle(.textSecondary)
                            .presentationDetents([.height(100), .medium])
                            .presentationDragIndicator(.visible)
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
                .typography(.caption)
                .padding([.leading, .trailing], 12)

                if let duration = player.currentItem?.duration {
                    Slider(value: player.sliderPosition, in: 0...(duration))
                        .frame(height: 8)
                        .offset(y: 4)
                        .tint(.accent)
                }
            }
            .zIndex(3)
            .onAppear(perform: {
                let progressCircleConfig = UIImage.SymbolConfiguration(scale: .small)
                let thumbImage = UIImage(systemName: "circle.fill", withConfiguration: progressCircleConfig)
                UISlider.appearance().setThumbImage(thumbImage, for: .normal)
            })
        }
    }
}

@Observable class MediaPlayerViewState {
    var isShowingControls = false
    var safeAreaDimensions = CGSize(
        width: UIScreen.main.bounds.width,
        height: UIScreen.main.bounds.height
    )

    var initialDragOffset: CGFloat? = nil
    var lastVideoPlayerTap: Date?

    var playerContainerOffset = CGSize.zero
    var playerContainerRotation = Double(0)
    var playerContainerDimensions = CGSize(
        width: UIScreen.main.bounds.width,
        height: UIScreen.main.bounds.height
    )

    var playerViewOffset = CGSize.zero
    var playerViewDimensions = CGSize(
        width: UIScreen.main.bounds.width,
        height: UIScreen.main.bounds.width * (9/16)
    )

    var detailsViewOffset = CGSize.zero

    func updateMode(playerMode: PlayerMode) {
        switch playerMode {
        case .portrait:
            withAnimation {
                playerContainerRotation = 0
                playerContainerDimensions = CGSize(
                    width: safeAreaDimensions.width,
                    height: safeAreaDimensions.width * (9/16)
                )
                playerViewDimensions = CGSize(
                    width: safeAreaDimensions.width,
                    height: safeAreaDimensions.width * (9/16)
                )
                playerContainerOffset = CGSize(
                    width: 0,
                    height: -safeAreaDimensions.height / 2 + playerViewDimensions.height / 2
                )
                playerViewOffset = CGSize(
                    width: 0,
                    height: 0
                )
                detailsViewOffset = CGSize(
                    width: playerContainerDimensions.width,
                    height: playerContainerDimensions.height / 2
                )
            }
        case .portraitFocused:
            withAnimation {
                playerContainerRotation = 0
                playerContainerDimensions = CGSize(
                    width: safeAreaDimensions.width,
                    height: safeAreaDimensions.height
                )
                playerContainerOffset = CGSize(
                    width: 0,
                    height: 0
                )
                playerViewDimensions = CGSize(
                    width: UIScreen.main.bounds.width,
                    height: UIScreen.main.bounds.width * (9/16)
                )
                playerViewOffset = CGSize(
                    width: 0,
                    height: 0
                )
                detailsViewOffset = CGSize(
                    width: playerContainerDimensions.width,
                    height: UIScreen.main.bounds.height
                )
            }
        case .landscapeFocused:
            withAnimation {
                playerContainerRotation = 0
                playerContainerDimensions = CGSize(
                    width: safeAreaDimensions.width,
                    height: UIScreen.main.bounds.height - 10
                )
                playerContainerOffset = CGSize(
                    width: 0,
                    height: 10
                )
                playerViewDimensions = CGSize(
                    width: safeAreaDimensions.width,
                    height: UIScreen.main.bounds.height
                )
                playerViewOffset = CGSize(
                    width: 0,
                    height: 0
                )
            }
        case .minimized:
            withAnimation {
                isShowingControls = false
                playerContainerRotation = 0
                playerContainerDimensions = CGSize(
                    width: safeAreaDimensions.width,
                    height: 72
                )
                playerContainerOffset = CGSize(
                    width: 0,
                    height: safeAreaDimensions.height / 2 - playerContainerDimensions.height / 2 - 50
                )
                playerViewDimensions = CGSize(
                    width: 128,
                    height: 72
                )
                playerViewOffset = CGSize(
                    width: -safeAreaDimensions.width / 2 + playerViewDimensions.width / 2,
                    height: 0
                )
                detailsViewOffset = CGSize(
                    width: playerContainerDimensions.width,
                    height: UIScreen.main.bounds.height
                )
            }
        default:
            playerContainerDimensions = CGSize(
                width: UIScreen.main.bounds.width,
                height: UIScreen.main.bounds.height
            )
        }
    }
}

struct PlayerContainer<Content: View>: View {
    @Environment(MediaPlayerViewState.self) private var viewState
    @Environment(MediaPlayerModel.self) private var player
    let content: Content

    init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    func handlePlayerTap() {
        let now = Date()
        viewState.lastVideoPlayerTap = now

        if (player.mode == .minimized) {
            withAnimation {
                player.mode = .portrait
            }
            return
        }

        withAnimation {
            viewState.isShowingControls.toggle()
        }

        DispatchQueue.main.asyncAfter(deadline: .now() + 5) {
            let futureTime = Date().addingTimeInterval(5)

            withAnimation {
                if futureTime.timeIntervalSince(viewState.lastVideoPlayerTap!) > 10 {
                    viewState.isShowingControls = false
                }
            }
        }
    }

    var handlePlayerDrag: some Gesture {
        DragGesture()
            .onChanged { drag in
                if (player.mode == .minimized) { return }

                if (viewState.initialDragOffset == nil) {
                    viewState.initialDragOffset = viewState.playerViewOffset.height
                }

                withAnimation {
                    viewState.playerContainerOffset.height = -viewState.safeAreaDimensions.height / 2 + viewState.playerContainerDimensions.height / 2 + drag.translation.height
                    viewState.detailsViewOffset.height = viewState.playerContainerDimensions.height / 2 + drag.translation.height
                }
            }
            .onEnded { drag in
                if (player.mode == .minimized) { return }

                if player.mode == .portrait {
                    if drag.translation.height > 50 {
                        withAnimation {
                            player.mode = .portraitFocused
                        }
                    } else {
                        withAnimation {
                            viewState.playerContainerOffset.height = -viewState.safeAreaDimensions.height / 2 + viewState.playerContainerDimensions.height / 2
                            viewState.detailsViewOffset.height = viewState.playerContainerDimensions.height / 2
                        }
                    }
                }

                if player.mode == .portraitFocused {
                    if drag.translation.height < -50 {
                        withAnimation {
                            player.mode = .portrait
                        }
                    } else {
                        withAnimation {
                            viewState.playerViewOffset.height = 0
                            viewState.detailsViewOffset.height = UIScreen.main.bounds.height
                        }
                    }
                }
            }
        }

    var body: some View {
        ZStack(alignment: .center) {
            content
        }
        .onAppear(perform: handlePlayerTap)
        .zIndex(3)
        .rotationEffect(Angle(degrees: viewState.playerContainerRotation))
        .background(.backgroundSecondary.opacity(player.mode == .minimized ? 1 : 0))
        .frame(
            width: viewState.playerContainerDimensions.width,
            height: viewState.playerContainerDimensions.height
        )
        .offset(
            x: viewState.playerContainerOffset.width,
            y: viewState.playerContainerOffset.height
        )
        .onTapGesture(perform: handlePlayerTap)
        .gesture(handlePlayerDrag)
        .foregroundStyle(.white)
    }
}

struct DetailsContainer<Content: View>: View {
    @Environment(MediaPlayerViewState.self) private var viewState
    let content: Content

    init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    var body: some View {
        ZStack {
            VStack {
                content
                Spacer()
            }
            .frame(width: viewState.safeAreaDimensions.width)
            .background(.backgroundSecondary)
        }
        .zIndex(1)
        .background(.blue)
        .opacity(2 - Double(viewState.playerViewOffset.height / 50))
        .offset(y: viewState.detailsViewOffset.height)
        .frame(
            width: viewState.safeAreaDimensions.width,
            height: viewState.safeAreaDimensions.height - viewState.playerContainerDimensions.height
        )
    }
}

struct MediaDetails: View {
    @Environment(MediaPlayerModel.self) private var player
    @State var isShowingDescription = false

    var body: some View {
        if (player.mode == .portrait) {
            HStack {
                VStack(alignment: .leading) {
                    if let title = player.currentItem?.title {
                        Text(title)
                            .typography(.heading3)
                    }

                    if let description = player.currentItem?.description {
                        Text(.init(description))
                                .frame(height: 20)
                                .truncationMode(.tail)
                                .typography(.caption)
                                .foregroundStyle(.textSecondary)
                        Button("Read More") {
                            isShowingDescription.toggle()
                        }
                        .typography(.caption)
                        .foregroundStyle(.textPrimary)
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
                }
                .padding([.leading, .trailing], 16)
                .padding([.top, .bottom], 20)
            }
        }
    }
}

struct MiniplayerControls: View {
    @Environment(MediaPlayerModel.self) private var player

    var body: some View {
        HStack {
            Spacer(minLength: 128)
            VStack(alignment: .leading) {
                if let title = player.currentItem?.title {
                    Text(title)
                        .typography(.caption)
                        .foregroundStyle(.textPrimary)
                }
            }.padding([.leading, .trailing], 8)
            .padding([.top, .bottom], 20)
            Spacer()
            Button(action: player.togglePlayPause) {
                SwiftUI.Image(systemName: player.isPlaying ? "pause.fill" : "play.fill")
                    .frame(width: 16, height: 16)
                    .foregroundStyle(.iconPrimary)
            }.padding([.trailing, .leading], 12)
            Button(action: {
                player.pause()
                player.mode = .hidden
            }) {
                SwiftUI.Image(systemName: "xmark")
                    .frame(width: 16, height: 16)
                    .foregroundStyle(.iconPrimary)
            }.padding([.trailing, .leading], 12)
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
