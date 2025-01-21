import SwiftUI

struct PlayerSettings: View {
    @Environment(MediaPlayerModel.self) private var player
    @Environment(MediaPlayerViewState.self) private var viewState
    @Environment(\.colorScheme) var colorScheme

    var body: some View {
        HStack {}
            .sheet(isPresented: Binding(
                get: { viewState.isShowingSettings },
                set: { val in  viewState.isShowingSettings  = val}
            )) {
                ZStack(alignment: .topTrailing){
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
                    }
                    .padding(.top, player.mode == .landscapeFocused ? 28 : 0)
                    .scrollContentBackground(.hidden)
                    
                    if player.mode == .landscapeFocused {
                        Button(action: {
                            viewState.isShowingSettings = false
                        }) {
                            Image(systemName: "xmark")
                                .foregroundColor(.textPrimary)
                                .padding()
                                .background(colorScheme == .dark ? .black : .white)
                                .clipShape(Circle())
                        }
                        .padding(4)
                        
                    }
                }
                .background(.neutral100)
                .presentationDragIndicator(.visible)
                
            }
    }
    
}
