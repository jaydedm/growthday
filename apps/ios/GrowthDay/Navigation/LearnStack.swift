import SwiftUI
import AVFoundation
import Amplify

struct LearnStack: View {
    @Environment(MediaPlayerModel.self) private var player
    
    var body: some View {
        LearnScreen()
    }
}

#Preview {
    LearnStack().environment(MediaPlayerModel())
}
