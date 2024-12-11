import SwiftUI
import Amplify

struct RestrictChallengeTask: View {
    var dayProgress: ChallengeDayProgress?
    var dayIndex: Int
    var taskIndex: Int
    @State private var loading = false
    @State private var restrictionState: RestrictionState?
    @Environment(ChallengeViewModel.self) var viewModel
    
    var content: AnyView
    
    var body: some View {
      let isLocked = restrictionState.map { state in
          switch state.type {
          case .none:
              return false
          case .lockedDay:
              return !DeveloperFeatureFlag.isEnabled(.futureChallenges)
          default:
              return true
          }
      } ?? false
        
        ZStack(alignment: .center) {
            if isLocked {
                VStack {
                    if let restrictionState {
                        switch restrictionState.type {
                        case .notStarted, .lockedDay:
                            if let timeToUnlock = restrictionState.timeToUnlock {
                                ChallengeUnlocksIn(secondsToStart: Int(timeToUnlock), color: Color.black.opacity(0.75))
                                    .padding(12)
                                    .background(.neutral100)
                                    .clipShape(RoundedRectangle(cornerRadius: 50))
                            }
                        case .notJoined:
                            Button(action: {
                                loading = true
                                Task {
                                    await joinChallengeAndUpdateState()
                                }
                            }) {
                                Label("Join Challenge to Unlock", systemImage: "lock")
                            }
                            .typography(.body)
                            .locked()
                            .foregroundStyle(Color.black.opacity(0.75))
                            .padding(12)
                            .background(loading ? Color.gray.opacity(0.5) : .neutral100)
                            .clipShape(RoundedRectangle(cornerRadius: 50))
                            .disabled(loading)
                        default:
                            EmptyView()
                        }
                    }
                }
                .zIndex(1)
            }
            
            content
                .disabled(isLocked)
                .blur(radius: isLocked ? 4 : 0)
                .padding(.vertical, isLocked ? 8 : 0)
        }
        .onAppear {
            restrictionState = viewModel.calculateRestrictionState(dayIndex: dayIndex, taskIndex: taskIndex, dayProgress: dayProgress)
        }
    }
    
    @MainActor
    private func joinChallengeAndUpdateState() async {
        await viewModel.joinChallenge()
        viewModel.selectedTab = TabBarItem(text: "Introduction")
        loading = false
    }
}
