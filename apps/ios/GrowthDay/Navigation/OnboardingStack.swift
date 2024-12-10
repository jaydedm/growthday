import SwiftUI

struct OnboardingStack: View {
    var onComplete: () -> Void
    
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(UserProfileViewModel.self) var userProfileViewModel
    @State private var currentScreen: OnboardingScreen = .intentCollection
    @State var didPurchase: Bool = false
    
    enum OnboardingScreen {
        case intentCollection
        case upsellValue
        case paywall
        case trialStarted
        case notifications
        case profileCompletion
        case preparingExperience
        case postPurchaseSurvey
    }
    
    func getPostNotificationScreen() -> OnboardingScreen {
        if !(authSession.user?.profileCompleted ?? false) {
            return .profileCompletion
        } else {
            return .preparingExperience
        }
    }
    
    private func transitionScreen(to screen: OnboardingScreen) {
        withAnimation {
            currentScreen = screen
        }
    }
    
    var body: some View {
        ZStack {
            switch currentScreen {
            case .intentCollection:
                IntentCollectionScreen(
                    onComplete: {
                        transitionScreen(to: .upsellValue)
                    }
                )
            case .upsellValue:
                UpsellValueScreen(onComplete: {
                    transitionScreen(to: .paywall)
                })
            case .paywall:
                OnboardingPaywallScreen(
                    onComplete: {
                        transitionScreen(to: .trialStarted)
                        didPurchase = true
                    },
                    onDismiss: {
                        transitionScreen(to: .notifications)
                    })
            case .trialStarted:
                TrialStartScreen(onComplete: {
                    transitionScreen(to: .notifications)
                })
            case .notifications:
                NotificationScreen(onComplete: {
                    transitionScreen(to: getPostNotificationScreen())
                })
            case .profileCompletion:
                ProfileCompletionScreen(
                    onComplete: {
                        transitionScreen(to: .preparingExperience)
                    }
                )
                
            case .preparingExperience:
                PreparingExperienceScreen(onComplete: {
                    if didPurchase {
                        transitionScreen(to: .postPurchaseSurvey)
                        
                    } else {
                        onComplete()
                    }
                    
                })
            case .postPurchaseSurvey:
                PostPurchaseSurveyScreen(
                    onComplete: {
                        onComplete()
                    }
                )
            }
        }
        .onAppear{
            if userProfileViewModel.hasOnboarded && !(authSession.user?.profileCompleted ?? false){
                currentScreen = .profileCompletion
            }
        }
        .environment(userProfileViewModel)
    }
}
