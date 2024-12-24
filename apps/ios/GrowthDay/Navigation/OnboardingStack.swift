import SwiftUI

struct OnboardingStack: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(UserProfileViewModel.self) var userProfileViewModel
    @State private var currentScreen: OnboardingScreen? = nil
    @State var didPurchase: Bool = false
    @AppStorage("onboardingScreen") var onboardingScreen: OnboardingScreen?
    
    enum OnboardingScreen: String {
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
        onboardingScreen = screen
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
                        await authSession.updateAttribute(attributeName: .custom("profile_completed"), value: "true")
                        await authSession.populateUserAttributes()
                    }
                    
                })
            case .postPurchaseSurvey:
                PostPurchaseSurveyScreen(
                    onComplete: {
                        await authSession.updateAttribute(attributeName: .custom("profile_completed"), value: "true")
                        await authSession.populateUserAttributes()
                    }
                )
            case .none:
                VStack {}
                .frame(maxHeight: .infinity)
                .background(.neutral50)
            }
        }
        .onFirstAppear {
            if let onboardingScreen {
                transitionScreen(to: onboardingScreen)
            } else {
                transitionScreen(to: .intentCollection)
            }
        }
        .environment(userProfileViewModel)
    }
}
