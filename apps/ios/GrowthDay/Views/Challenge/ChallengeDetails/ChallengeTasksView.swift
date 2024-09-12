import SwiftUI
import Kingfisher
import Amplify

struct ChallengeTasksView: View {
    @Environment(ChallengeViewModel.self) var viewModel
    
    var body: some View {
        VStack {
            if let challenge = viewModel.challenge {
                tabHeader(challenge: challenge, progressMap: viewModel.challengeProgressMap)
                
                TabView(selection: Binding(
                    get: { viewModel.selectedDayIndex },
                    set: { viewModel.selectedDayIndex = $0 }
                )
                ) {
                    ForEach(challenge.days.indices, id: \.self) { index in
                        let day = challenge.days[index]
                        VStack {
                            ChallengeDayView(dayIndex: index, day: day, dayProgress: viewModel.challengeProgressMap[day.slugId!])
                        }
                        .tag(index)
                        .padding()
                    }
                }
                .tabViewStyle(PageTabViewStyle(indexDisplayMode: .never))
            } else {
                Text("Loading challenge...")
                    .typography(.bodySmall)
            }
        }
    }
    
    @ViewBuilder
    private func tabHeader(challenge: Challenge, progressMap: [String: ChallengeDayProgress]) -> some View {
        HStack {
            Button(action: {
                withAnimation {
                    viewModel.selectedDayIndex = max(viewModel.selectedDayIndex - 1, 0)
                    viewModel.updateActiveDay()
                }
            }) {
                Image(systemName: "chevron.left")
                    .font(.system(size: 20))
                    .padding(.horizontal, 16)
            }
            .disabled(viewModel.selectedDayIndex == 0)
            .frame(width: 44, alignment: .leading)
            
            Spacer()
            
            VStack(spacing: 4) {
                Text("\(challenge.days[viewModel.selectedDayIndex].title ?? "")")
                    .font(.headline)
                    .multilineTextAlignment(.center)
                
                let day = challenge.days[viewModel.selectedDayIndex]
                let completedTasks = progressMap[day.slugId!]?.children?.filter { $0?.completeTime != nil }.count ?? 0
                let totalTasks = day.tasks.count
                let isComplete = completedTasks == totalTasks
                
                HStack {
                    Text("\(completedTasks) of \(totalTasks)")
                        .font(.caption)
                        .foregroundColor(.secondary)
                    if isComplete {
                        Image(systemName: "checkmark.circle.fill")
                            .foregroundColor(.green)
                    }
                }
            }
            .frame(maxWidth: .infinity)
            
            Spacer()
            
            Button(action: {
                withAnimation {
                    viewModel.selectedDayIndex = min(viewModel.selectedDayIndex + 1, challenge.days.count - 1)
                    viewModel.updateActiveDay()
                }
            }) {
                Image(systemName: "chevron.right")
                    .font(.system(size: 20))
                    .padding(.horizontal, 16)
            }
            .disabled(viewModel.selectedDayIndex == challenge.days.count - 1)
            .frame(width: 44, alignment: .trailing)
        }
        .padding(.vertical, 8)
    }
}
