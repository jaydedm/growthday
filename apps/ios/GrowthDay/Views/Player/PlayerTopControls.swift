import SwiftUI

struct PlayerTopControls: View {
    @Environment(MediaPlayerModel.self) private var player
    @Environment(MediaPlayerViewState.self) private var viewState
    private var socialProofModel = SocialProofModel()

    var body: some View {
        if player.mode == .minimized { EmptyView() } else {
            VStack {
                HStack {
                    if player.mode != .landscapeFocused {
                        Button(action: {
                            dismissKeyboard()
                            withAnimation {
                                player.mode = .minimized
                            }
                        }) {
                            SwiftUI.Image(systemName: "chevron.down").tint(.iconPrimary)
                        }.zIndex(10)
                    }

                    Spacer()

                    if player.currentItem?.entityType == .dailyfire {
                        VStack {
                            HStack {
                                Text("Your Daily")
                                    .typography(.heading4)
                                    .padding(.trailing, -4)

                                Text("🔥")
                                    .baselineOffset(6)
                            }

                            if let title = player.currentItem?.title {
                                Text(title)
                                    .typography(.body)
                            }
                        }
                    }

                    Spacer()

                    HStack {
                        if isShowingShareButton() {
                            let shareUrl = player.currentItem?.shareUrl
                            let title = player.currentItem?.title ?? shareUrl
                            let entityId = player.currentItem?.entityId
                            
                            ShareLink(
                                item: URL(string: shareUrl!)!,
                                preview: SharePreview(
                                    title!,
                                    image: SwiftUI.Image("GrowthDayOrangLogo")
                                )) {
                                ShareIcon()
                                    .stroke(.white)
                                    .frame(width: 24, height: 24)
                            }
                            .simultaneousGesture(TapGesture().onEnded {
                                viewState.isPlayerDetailPresented = false
                                handleShareIconTapped(entityId: entityId!)
                            })
                        }
                    }
                }
                .foregroundStyle(.white)
                .padding([.leading, .trailing], 16)
                .padding([.top, .bottom], 12)

                Spacer()
            }
        }

    }
    
    private func isShowingShareButton() -> Bool {
        let shareUrl = player.currentItem?.shareUrl
        let entityId = player.currentItem?.entityId
        let isFeaturedVideo = player.currentItem?.entityType == .featuredVideo
        
        if shareUrl == nil { return false }
        if entityId == nil { return false }
        if isFeaturedVideo { return false }
        
        return true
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
