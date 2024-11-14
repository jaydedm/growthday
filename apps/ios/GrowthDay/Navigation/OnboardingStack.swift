import SwiftUI

struct OnboardingStack: View {
    var onComplete: () -> Void

    @Environment(AuthSessionModel.self) private var authSession
    @State private var currentScreen: OnboardingScreen = .intentCollection
    @State var userProfileViewModel: UserProfileViewModel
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
            return .preparingExperience
        } else {
            return .postPurchaseSurvey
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
                    }, userProfileViewModel: userProfileViewModel)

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
                    },
                    firstName: authSession.user?.firstName ?? "",
                    lastName: authSession.user?.lastName ?? "",
                    phoneNumber: authSession.user?.phoneNumber ?? "",
                    userProfileViewModel: userProfileViewModel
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
                    }, userProfileViewModel: userProfileViewModel)
            }
        }
    }
}
