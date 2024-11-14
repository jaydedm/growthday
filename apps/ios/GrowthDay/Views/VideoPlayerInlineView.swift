import SwiftUI
import AVKit

struct VideoPlayerInlineView: View {
    let urlString: String
    @State private var isPlaying = false
    @StateObject private var playerHolder: PlayerHolder

    init(urlString: String) {
        self.urlString = urlString
        _playerHolder = StateObject(wrappedValue: PlayerHolder(urlString: urlString))
    }

    var body: some View {
        ZStack {
            VideoPlayerInlineUIControllerView(player: playerHolder.player)
            
            Button(action: {
                togglePlayback()
            }) {
                Image(systemName: isPlaying ? "pause.circle.fill" : "play.circle.fill")
                    .resizable()
                    .frame(width: 50, height: 50)
                    .foregroundColor(.white)
                    .background(Color.black.opacity(0.6))
                    .clipShape(Circle())
            }
        }
    }

    private func togglePlayback() {
        if isPlaying {
            playerHolder.player.pause()
        } else {
            playerHolder.player.play()
        }
        isPlaying.toggle()
    }
}

class PlayerHolder: ObservableObject {
    let player: AVPlayer

    init(urlString: String) {
        guard let url = URL(string: urlString) else {
            fatalError("Invalid URL string: \(urlString)")
        }
        self.player = AVPlayer(url: url)
    }
}

struct VideoPlayerInlineUIControllerView: UIViewControllerRepresentable {
    let player: AVPlayer

    func makeUIViewController(context: Context) -> AVPlayerViewController {
        let controller = AVPlayerViewController()
        controller.player = player
        controller.showsPlaybackControls = false
        return controller
    }

    func updateUIViewController(_ uiViewController: AVPlayerViewController, context: Context) {
        uiViewController.player = player
    }
}
