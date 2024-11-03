import SwiftUI

enum FlowStep {
  case signupPage
  case emailLogin
  case intentCollection
  case valueScreen
  case paywall
  case trialInfo
  case notifications
  case profileCompletion
  case prepareAnimation
  case survey
}

struct OnboardingStack: View {
  @State private var currentStep: FlowStep = .signupPage
  @State private var userExists: Bool = false
  @State private var isSubscribed: Bool = false
  
  var body: some View {
    VStack {
      //      switch currentStep {
      
      
      //      case .intentCollection:
      //        IntentCollectionPage()
      //          .onContinue {
      //            currentStep = .valueScreen
      //          }
      //      case .valueScreen:
      //        ValueScreen()
      //          .onContinue {
      //            currentStep = .paywall
      //          }
      //      case .paywall:
      //        PaywallPage()
      //          .onSubscribe { subscribed in
      //            isSubscribed = subscribed
      //            currentStep = isSubscribed ? .trialInfo : .notifications
      //          }
      //      case .trialInfo:
      //        TrialInfoPage()
      //          .onContinue {
      //            currentStep = .profileCompletion
      //          }
      //      case .notifications:
      //        EnableNotificationsPage()
      //          .onContinue {
      //            currentStep = .profileCompletion
      //          }
      //      case .profileCompletion:
      //        PhoneNumberPage()
      //          .onComplete {
      //            // Handle the end of the flow
      //            currentStep = .prepareAnimation
      //          }
      //      }
      //    case .prepareAnimation:
      //      PrepareAnimationPage()
      //        .onComplete {
      //          currentStep = isSubscribed ? .survey  // Move back to the authenticated Stack.
      //        }
      //    }
    }
  }
}
