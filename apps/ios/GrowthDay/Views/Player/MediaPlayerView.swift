import SwiftUI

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

                        if player.currentItem?.mediaType != .text && player.currentItem?.entityType != .dailyfire {
                            VideoPlayerView()
                                .zIndex(2)
                        }

                        if player.currentItem?.mediaType == .text && player.mode != .minimized {
                            ScrollView {
                                RichTextReaderView(Binding(
                                    get: { player.currentItem?.description ?? "" },
                                    set: { _ in }
                                ), foregroundColor: .white)
                                .background(.black)
                                .padding(.horizontal, 4)
                                .truncationMode(.tail)
                                .typography(.caption)
                            }
                            .zIndex(3)
                        }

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
                        if player.currentItem?.entityType == .event{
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
                if newOrientation == .portraitUpsideDown{
                    player.mode = .portraitFocused
                }else if newOrientation.isLandscape {
                    player.mode = .landscapeFocused
                } else if newOrientation.isPortrait && player.mode == .landscapeFocused {
                    player.mode = .portraitFocused
                }
            }
            .onChange(of: player.mode) {
                viewState.safeAreaDimensions = geometry.size
                viewState.updateMode(playerMode: player.mode, currentItem: player.currentItem)
            }
            .onChange(of: player.currentItem?.mediaType) {
                if player.currentItem?.mediaType == .text {
                    viewState.activeTab = .outline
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
        }
    }
}

struct PlayerTopControls: View {
    @Environment(MediaPlayerModel.self) private var player
    @Environment(MediaPlayerViewState.self) private var viewState
    private var socialProofModel = SocialProofModel()

    var body: some View {
        if (player.mode == .minimized) { EmptyView() } else {
            VStack {
                HStack {
                    Button(action: {
                        dismissKeyboard()
                        withAnimation {
                            player.mode = .minimized
                        }
                    }) {
                        SwiftUI.Image(systemName: "chevron.down").tint(.iconPrimary)
                    }.zIndex(10)

                    Spacer()

                    if player.currentItem?.entityType == .dailyfire {
                        VStack {
                            Text("Your Daily 🔥")
                                .typography(.heading4)
                            if let title = player.currentItem?.title {
                                Text(title)
                                    .typography(.body)
                            }
                        }
                    }

                    Spacer()

                    if (player.currentItem?.entityType == .dailyfire || player.currentItem?.entityType == .event),
                       let shareUrl = player.currentItem?.shareUrl,
                       let entityId = player.currentItem?.entityId {
                        ShareLink(item: URL(string: shareUrl)!, preview: SharePreview(player.currentItem?.title ?? shareUrl, image: SwiftUI.Image("GrowthDayOrangLogo"))) {
                            ShareIcon()
                                .stroke(.white)
                                .frame(width: 24, height: 24)
                        }
                        .simultaneousGesture(TapGesture().onEnded {
                            viewState.isPlayerDetailPresented = false
                            handleShareIconTapped(entityId: entityId)
                        })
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
        socialProofModel.incrementShareCount()
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
            self.checkForShareSheetDismissal()
        }
    }

    func checkForShareSheetDismissal() {
        guard !viewState.isPlayerDetailPresented else { return }

        DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) {
            if getKeyWindow()?.rootViewController?.presentedViewController == nil {
                viewState.isPlayerDetailPresented = true
            } else {
                self.checkForShareSheetDismissal()
            }
        }
    }
}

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

@Observable
class MediaPlayerViewState {
    var activeTab: MediaActions = .comments
    var activeTabBinding: Binding<MediaActions> {
        Binding(
            get: { self.activeTab },
            set: { self.activeTab = $0 }
        )
    }
    var isShowingControls = false
    var safeAreaInsets: EdgeInsets = .init()
    var safeAreaDimensions = CGSize(
        width: UIScreen.main.bounds.width,
        height: UIScreen.main.bounds.height
    )
    var isShowingSettings = false

    var orientation = UIDeviceOrientation.unknown

    let dailyFireCTAHeight = CGFloat(44)
    var initialDragOffset: CGFloat? = nil
    var lastVideoPlayerTap: Date?

    var playerContainerOffset = CGSize.zero
    var playerContainerRotation = Double(0)
    var playerContainerDimensions = CGSize(
        width: UIScreen.main.bounds.width,
        height: UIScreen.main.bounds.height
    )

    var detailsContainerOffset = CGSize.zero
    var detailsContainerDimensions = CGSize(
        width: UIScreen.main.bounds.width,
        height: UIScreen.main.bounds.height
    )

    var isShareSheetPresented: Bool = false
    var isPlayerDetailPresented: Bool = false
    var playerViewOffset = CGSize.zero
    var playerViewDimensions = CGSize(
        width: UIScreen.main.bounds.width,
        height: UIScreen.main.bounds.width * (9/16)
    )

    var isShowingDetails = false
    var detailsViewHeight = CGFloat(
        UIScreen.main.bounds.height - UIScreen.main.bounds.width * (9/16) - 8
    )

    func updateMode(playerMode: PlayerMode, currentItem: CurrentItem? = nil) {
        switch playerMode {
        case .portrait:
            withAnimation(.snappy) {
                playerContainerRotation = 0
                playerViewDimensions = CGSize(
                    width: safeAreaDimensions.width,
                    height: safeAreaDimensions.width * (9/16)
                )
                playerViewOffset = CGSize(
                    width: 0,
                    height: 0
                )

                if currentItem?.entityType == .dailyfire {
                    playerContainerDimensions = CGSize(
                        width: safeAreaDimensions.width,
                        height: safeAreaDimensions.width * (9/16) + dailyFireCTAHeight
                    )
                    playerContainerOffset = CGSize(
                        width: 0,
                        height: -safeAreaDimensions.height / 2 + playerContainerDimensions.height / 2
                    )
                    detailsViewHeight = CGFloat(
                        safeAreaDimensions.height - playerContainerDimensions.height + 16
                    )
                    isShowingDetails = false
                } else {
                    playerContainerDimensions = CGSize(
                        width: safeAreaDimensions.width,
                        height: safeAreaDimensions.width * (9/16)
                    )
                    playerContainerOffset = CGSize(
                        width: 0,
                        height: -safeAreaDimensions.height / 2 + playerContainerDimensions.height / 2
                    )
                    detailsViewHeight = CGFloat(
                        safeAreaDimensions.height - playerContainerDimensions.height + 8
                    )
                    isShowingDetails = true
                }

                detailsContainerDimensions = CGSize(
                    width: safeAreaDimensions.width,
                    height: safeAreaDimensions.height - playerContainerDimensions.height
                )
                detailsContainerOffset = CGSize(
                    width: 0,
                    height: playerContainerDimensions.height / 2
                )

                isPlayerDetailPresented = true
            }
        case .portraitFocused:
            withAnimation(.snappy) {
                playerContainerRotation = 0
                playerContainerDimensions = CGSize(
                    width: safeAreaDimensions.width,
                    height: safeAreaDimensions.height
                )
                playerContainerOffset = CGSize(
                    width: 0,
                    height: safeAreaInsets.top
                )
                playerViewDimensions = CGSize(
                    width: UIScreen.main.bounds.width,
                    height:  currentItem?.mediaType == .text ? safeAreaDimensions.height : UIScreen.main.bounds.width * (9/16)
                )
                playerViewOffset = CGSize(
                    width: 0,
                    height: 0
                )
                detailsContainerDimensions = CGSize(
                    width: safeAreaDimensions.width,
                    height: 0
                )
                detailsContainerOffset = CGSize(
                    width: 0,
                    height: safeAreaDimensions.height
                )
                isShowingDetails = false
                isPlayerDetailPresented = false
            }
        case .landscapeFocused:
            withAnimation(.snappy) {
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
                detailsContainerDimensions = CGSize(
                    width: safeAreaDimensions.height,
                    height: 0
                )
                detailsContainerOffset = CGSize(
                    width: 0,
                    height: safeAreaDimensions.width
                )
                isShowingDetails = false
                isPlayerDetailPresented = false
            }
        case .minimized:
            withAnimation(.snappy) {
                isShowingControls = false
                playerContainerRotation = 0
                playerContainerDimensions = CGSize(
                    width: safeAreaDimensions.width,
                    height: 72
                )
                playerContainerOffset = CGSize(
                    width: 0,
                    height: safeAreaDimensions.height / 2 - playerContainerDimensions.height / 2 - (orientation.isLandscape ? 36 : 48)
                )
                playerViewDimensions = CGSize(
                    width: 128,
                    height: 72
                )
                playerViewOffset = CGSize(
                    width: -safeAreaDimensions.width / 2 + playerViewDimensions.width / 2,
                    height: 0
                )
                detailsContainerDimensions = CGSize(
                    width: safeAreaDimensions.width,
                    height: 0
                )
                detailsContainerOffset = CGSize(
                    width: 0,
                    height: safeAreaDimensions.height
                )
                isShowingDetails = false
                isPlayerDetailPresented = false
            }
        case .hidden:
            playerContainerDimensions = CGSize(
                width: safeAreaDimensions.width,
                height: 0
            )
            playerContainerOffset = CGSize(
                width: 0,
                height: safeAreaDimensions.height
            )
            playerViewDimensions = CGSize(
                width: safeAreaDimensions.width,
                height: 0
            )
            playerViewOffset = CGSize(
                width: 0,
                height: safeAreaDimensions.height
            )
            detailsContainerDimensions = CGSize(
                width: safeAreaDimensions.width,
                height: 0
            )
            detailsContainerOffset = CGSize(
                width: 0,
                height: safeAreaDimensions.height
            )
            isShowingControls = false
            isShowingDetails = false
            isPlayerDetailPresented = false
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
        if player.mode == .minimized {
            withAnimation {
                player.mode = .portrait
            }
        }


        let now = Date()
        viewState.lastVideoPlayerTap = now

        withAnimation {
            viewState.isShowingControls.toggle()
        }
        
        guard player.currentItem?.entityType != EntityType.dailyfire else {
            return viewState.isShowingControls = true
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

    func onAppear() {
        guard player.currentItem?.entityType != .dailyfire else { return }
        withAnimation {
            viewState.isShowingControls = true
        }


        let now = Date()
        viewState.lastVideoPlayerTap = now

        DispatchQueue.main.asyncAfter(deadline: .now() + 5) {
            let futureTime = Date().addingTimeInterval(5)

            withAnimation {
                if futureTime.timeIntervalSince(viewState.lastVideoPlayerTap!) > 10 {
                    viewState.isShowingControls = false
                }
            }
        }
    }

    var body: some View {
        content
            .onTapGesture(perform: handlePlayerTap)
            .foregroundStyle(.white)
    }
}
struct PlayerSettings: View {
    @Environment(MediaPlayerModel.self) private var player
    @Environment(MediaPlayerViewState.self) private var viewState

    var body: some View {
            HStack {}
            .sheet(isPresented: Binding(
                get: { viewState.isShowingSettings },
                set: { val in  viewState.isShowingSettings  = val}
            )) {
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
                    .presentationDetents([.height(viewState.detailsViewHeight)])
                    .presentationBackgroundInteraction(.enabled)
                    .presentationDragIndicator(.visible)
                }
            }
    }

}

struct MediaDetails: View {
    @Environment(MediaPlayerModel.self) private var player
    @Environment(MediaPlayerViewState.self) private var viewState
    @State var isShowingDescription = false
    @State var richTextDescription: String = ""

    var body: some View {
        if (viewState.isShowingDetails) {
            HStack {
                VStack(alignment: .leading) {
                    if let title = player.currentItem?.title {
                        Text(title)
                            .typography(.heading3)
                    }

                    if player.currentItem?.mediaType != .text {
                        RichTextReaderView($richTextDescription, foregroundColor: .textSecondary)
                            .frame(height: 20)
                            .truncationMode(.tail)
                            .typography(.caption)

                        Button("Read More") {
                            isShowingDescription.toggle()
                        }
                        .typography(.caption)
                        .foregroundStyle(.textPrimary)
                    }
                }

                Spacer()
            }
            .onAppear { updateRichTextDescription() }
            .onChange(of: player.currentItem?.description) { updateRichTextDescription() }
            .padding([.leading, .trailing], 16)
            .padding([.top, .bottom], 20)
            .sheet(isPresented: $isShowingDescription) {
                VStack(alignment: .leading) {
                    Spacer()
                    Text("About")
                        .typography(.heading3)
                        .padding([.leading, .trailing], 16)
                        .padding([.top], 16)

                    ScrollView {
                        RichTextReaderView($richTextDescription, foregroundColor: .textSecondary)
                            .typography(.caption)
                            .padding([.leading, .trailing], 16)
                    }
                }
                .presentationDetents([.height(viewState.detailsViewHeight)])
                .presentationBackgroundInteraction(.enabled)
                .presentationDragIndicator(.visible)
            }
        }
    }

    private func updateRichTextDescription() {
        if let description = player.currentItem?.description {
            richTextDescription = description
        }
    }
}

struct MiniplayerControls: View {
    @Environment(MediaPlayerModel.self) private var player

    var body: some View {
        HStack {
            /// Adjust for whether the DF icon or video player is showing in miniplayer
            if player.currentItem?.mediaType == .text || player.currentItem?.entityType == .dailyfire {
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
        .frame(maxHeight: 60)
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
