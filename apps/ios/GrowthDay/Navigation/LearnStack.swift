import SwiftUI
import AVFoundation

struct LearnStack: View {
    @Environment(MediaPlayerModel.self) private var player
    var playerItem = AVPlayerItem(url: URL(string: "https://embed-ssl.wistia.com/deliveries/4237792df08356d2faad9413dc4b5b1323de1d92/file.mp4")!)
    
    var body: some View {
        VStack {
            Text("Test Text")
                .typography(textVariant: .overline)
            Text("Learn")
                .typography(textVariant: .heading2)
                    .accessibilityIdentifier(TestID.learnScreen)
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
