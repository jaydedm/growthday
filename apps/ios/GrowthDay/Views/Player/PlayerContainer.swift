import SwiftUI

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

        DispatchQueue.main.asyncAfter(deadline: .now() + 20) {
            let futureTime = Date().addingTimeInterval(20)

            withAnimation {
                if futureTime.timeIntervalSince(viewState.lastVideoPlayerTap!) > 40 {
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
            .contentShape(Rectangle())
            .onTapGesture(perform: handlePlayerTap)
            .foregroundStyle(.white)
    }
}
