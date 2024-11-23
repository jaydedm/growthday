import SwiftUI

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
            withAnimation {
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
            withAnimation() {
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
            withAnimation {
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
        case .bricked:
            withAnimation {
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
        case .hidden:
            withAnimation {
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
                isShowingControls = false
                isShowingDetails = false
                isPlayerDetailPresented = false                
            }
        }
    }
}
