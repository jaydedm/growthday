import SwiftUI
import Amplify

struct ChallengeIntroductionView: View {
    @Environment(ChallengeViewModel.self) var viewModel

    @State var isJoining = false
    var body: some View {
        ScrollView(showsIndicators: false) {
            VStack(alignment: .leading, spacing: 16) {
                if !viewModel.isLoading, let challenge = viewModel.challenge {
                    joinButtonSection
                    challengeDescription(challenge)
                    ChallengeDayAndJoinCount(item: challenge)
                        .typography(.body)
                    progressUnlockSection(challenge: challenge)
                    progressSection(challenge: challenge)
                    challengeTaskListSection(challenge: challenge)
                } else {
                    ProgressView()
                }
                Spacer()
            }
            .padding()
        }
    }

    @ViewBuilder
    private var joinButtonSection: some View {
        if viewModel.challengeProgress == nil {
            Button(action: { 
                isJoining = true
                Task { await viewModel.joinChallenge() }
                isJoining = false
            }) {
                Text("Join Challenge")
            }
            .buttonStyle(.primary, isDisabled: isJoining)
            .locked()
            .disabled(isJoining)
        }
    }

    @ViewBuilder
    private func challengeDescription(_ challenge: Challenge) -> some View {
        if let description = challenge.description {
            RichTextReaderView(Binding(
                get: { description },
                set: { _ in }
            ))
        }
    }

    @ViewBuilder
    private func progressUnlockSection(challenge: Challenge) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            if let progress = viewModel.challengeProgress, progress.isComplete {
                HStack {
                    if let completionTime = progress.completionTime?.foundationDate {
                        ChallengeCompletedOn(completionTime: completionTime)
                    }
                    Spacer()
                    ChallengeCoinDisplay(progress: progress, challenge: challenge)
                }
            } else if challenge.isInFuture {
                ChallengeUnlocksIn(secondsToStart: challenge.secondsToStart)
            }
        }
    }

    @ViewBuilder
    private func progressSection(challenge: Challenge) -> some View {
        if let progress = viewModel.challengeProgress {
            HStack {
                ChallengeProgressBar(
                    totalTasksCount: progress.tasks.count,
                    completedTasksCount: progress.completedTasksCount,
                    isShowingCount: false,
                    textColor: .textPrimary
                )
                if !progress.isComplete {
                    ChallengeCoinDisplay(progress: progress, challenge: challenge)
                }
            }
        }
    }

    @ViewBuilder
    private func ChallengeCoinDisplay(progress: ChallengeProgress, challenge: Challenge) -> some View {
        HStack {
            Image("growthcoin")
                .resizable()
                .frame(width: 14, height: 14)
            Text("\(progress.coinsEarned ?? 0)/\(challenge.children?.entities.items.count ?? 0) coins")
                .typography(.bodySmall)
        }
    }

    @ViewBuilder
    private func challengeTaskListSection(challenge: Challenge) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            ForEach(challenge.days.indices, id: \.self) { index in
                let day = challenge.days[index]
                let completedTasks = viewModel.challengeProgressMap[day.id!]?.children?.filter { $0?.completeTime != nil }.count ?? 0
                let totalTasks = day.tasks.count
                let isActiveDay = (viewModel.activeDayIndex ?? 0) == index

                HStack {
                    Text(day.title ?? "")
                        .typography(.body)
                    Spacer()
                    Text("\(completedTasks) of \(totalTasks)")
                        .typography(.body)

                    if isActiveDay {
                        Image(systemName: "chevron.right")
                    }
                }
                .contentShape(Rectangle())
                .onTapGesture {
                    viewModel.selectedDayIndex = index
                    viewModel.updateActiveDay()
                    withAnimation {
                        viewModel.selectedTab = TabBarItem(text: "Tasks")
                    }
                }
                Divider()
            }
        }
    }
}
