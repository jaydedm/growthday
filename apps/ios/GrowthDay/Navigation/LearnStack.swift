import SwiftUI
import AVFoundation

struct LearnStack: View {
    @Environment(MediaPlayerModel.self) private var player
    var playerItem = AVPlayerItem(url: URL(string: "https://embed-ssl.wistia.com/deliveries/4237792df08356d2faad9413dc4b5b1323de1d92/file.mp4")!)
    
    var body: some View {
        VStack {
            Text("Test Text")
                .typography(.heading3)
            Text("Learn")
                .typography(.heading2)
                .accessibilityIdentifier(Identifiers.Screens.Learn.title)
            Button("Play HPX") {
                withAnimation {
                    player.addPlayerItem(playerItem: playerItem)
                    player.play()
                    player.isVisible = true
                }
            }
        }
    }
}

#Preview {
    LearnStack(
        playerItem: AVPlayerItem(url: URL(string: "https://embed-ssl.wistia.com/deliveries/4237792df08356d2faad9413dc4b5b1323de1d92/file.mp4")!)
    ).environment(MediaPlayerModel())
}
