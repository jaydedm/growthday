import SwiftUI

struct PlayerViewerCount: View {
    @State private var viewModel = ViewerCountViewModel()
    @Environment(MediaPlayerModel.self) private var player

    var body: some View {
        if let parentId = player.currentItem?.entityId {
            HStack(spacing: 4) {
                Image(systemName: "person")
                    .foregroundColor(.white)
                    .font(.system(size: 12, weight: .medium))

                Text(Formatters.roundedWithAbbreviations(viewModel.viewerCount))
                    .foregroundColor(.white)
                    .typography(.caption)
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 6)
            .background(Color.black.opacity(0.8))
            .cornerRadius(10)
            .task {
                await viewModel.loadViewerCount(parentId)
                viewModel.subscribe(parentId)
            }
            .onDisappear {
                viewModel.onUpdateSubscription?.cancel()
            }
        }
    }
}
