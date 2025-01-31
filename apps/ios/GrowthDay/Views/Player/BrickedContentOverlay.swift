import SwiftUI
import RevenueCat
import RevenueCatUI
import SwiftData

struct BrickedContentOverlay: View {
    @Environment(MediaPlayerModel.self) private var player
    @Environment(MediaPlayerViewState.self) private var viewState
    @Query private var media: [BrickedMedia]
    @State var offering: RevenueCat.Offering?

    var body: some View {
        if player.mode == .bricked {
            VStack {
                HStack {
                    Button(action: {
                        dismissKeyboard()
                        withAnimation {
                            player.reset()
                        }
                    }) {
                        SwiftUI.Image(systemName: "xmark").tint(.iconPrimary)
                    }

                    Spacer()
                }
                .padding(.horizontal, 16)

                Spacer()

                Text("Feeling Inspired?")
                    .typography(.heading3)
                    .foregroundStyle(.textPrimary)
                    .padding(.bottom, 4)
                Text("Get the full experience!")
                    .typography(.heading5)
                    .foregroundStyle(.textPrimary)
                    .padding(.bottom, 12)
                Button("Upgrade Your Plan") {
                    getOfferings()
                }
                .buttonStyle(.primarySmall)

                Spacer()
            }
            .frame(
                width: viewState.playerContainerDimensions.width,
                height: viewState.playerContainerDimensions.height
            )
            .background(.thinMaterial)
            .zIndex(11)
            .sheet(item: $offering) { currentOffering in
                PaywallView(
                    offering: currentOffering,
                    displayCloseButton: true
                )
            }
        }
    }

    private func getOfferings() {
        Task {
            offering = await RevenueCatService.currentOffering(for: .mediaPlayer)
        }
    }
}
