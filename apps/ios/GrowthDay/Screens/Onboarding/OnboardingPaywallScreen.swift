import RevenueCat
import RevenueCatUI
import SwiftUI

struct OnboardingPaywallScreen: View {
    var onComplete: () -> Void
    var onDismiss: () -> Void
    
    var body: some View {
        ZStack {
            Color.white.ignoresSafeArea()
        }
        .presentPaywallIfNeeded(
            requiredEntitlementIdentifier: "01_MASTERY",
            purchaseCompleted: { customerInfo in
                onComplete()
            },
            restoreCompleted: { customerInfo in
                onComplete()
            },
            onDismiss: onDismiss
        )
    }
}

#Preview {
    OnboardingPaywallScreen(onComplete: {}, onDismiss: {})
}
