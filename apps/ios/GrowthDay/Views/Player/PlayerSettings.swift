import SwiftUI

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
