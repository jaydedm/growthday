import RevenueCat
import RevenueCatUI
import SwiftUI

struct OnboardingPaywallScreen: View {
    var onComplete: () -> Void
    var onDismiss: () -> Void

    var body: some View {
        ZStack {
            Color.white.ignoresSafeArea()
            VStack(alignment: .center) {
                Spacer()
                ProgressView()
                Spacer()
                Button(action: {
                    onDismiss()
                }) {
                    Text("Continue")
                        .typography(.buttonSmall)
                }
                .buttonStyle(.primary)
            }
            .padding(.all, 16)
        }
        .onAppear {
            if RevenueCatService.isConfigured == false {
                onDismiss()
            }
        }
        .track("Onboarding Paywall")
        .presentPaywallIfNeeded(
            requiredEntitlementIdentifier: "01_MASTERY",
            purchaseCompleted: { _ in
                onComplete()
            },
            restoreCompleted: { _ in
                onComplete()
            },
            onDismiss: onDismiss
        )
    }
}

#Preview {
    OnboardingPaywallScreen(onComplete: {}, onDismiss: {})
}
