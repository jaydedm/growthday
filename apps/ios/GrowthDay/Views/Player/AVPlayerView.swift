import SwiftUI
import AVKit

struct AVPlayerView: UIViewControllerRepresentable {
    @Environment(MediaPlayerModel.self) private var player
    
    func makeUIViewController(context: Context) -> AVPlayerViewController {
        let controller = AVPlayerViewController()
        controller.player = player.AVPlayerInstance
        controller.showsPlaybackControls = false
        controller.allowsVideoFrameAnalysis = false
        
        return controller
    }
    
    func updateUIViewController(_ uiViewController: AVPlayerViewController, context: Context) {}
}
