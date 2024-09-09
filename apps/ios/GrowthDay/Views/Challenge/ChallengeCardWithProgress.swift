import SwiftUI
import Amplify
import Kingfisher

struct ChallengeCardWithProgress: View {
    var challenge: Challenge
    var progress: ChallengeProgress?
    let width = UIScreen.main.bounds.width - 32
    
    var body: some View {
        VStack {
            if let url = challenge.imageUrl {
                NavigationLink(destination: ChallengeScreen(challengeId: challenge.slugId, challengeProgress: progress)) {
                    ZStack(alignment: .bottom) {
                        KFImage(url)
                            .resizable()
                            .placeholder {
                                ProgressView()
                            }
                            .aspectRatio(contentMode: .fill)
                            .frame(width: width, height: width * 0.5625)
                            .clipShape(RoundedRectangle(cornerRadius: 8))
                        
                        VStack(alignment: .leading, spacing: 8) {
                            if let progress {
                                joinedChallengeContent(progress: progress)
                            } else {
                                unJoinedchallengeContent()
                            }
                        }
                        .padding()
                        .frame(maxWidth: .infinity)
                        .background(Color.black.opacity(0.75))
                    }
                    .clipShape(RoundedRectangle(cornerRadius: 8))
                }
            }
        }
    }
    
    
    @ViewBuilder
    private func unJoinedchallengeContent() -> some View {
        ChallengeDayAndJoinCount(item: challenge)
            .typography(.body)
            .foregroundColor(.white)
        
        if challenge.isInFuture {
            ChallengeUnlocksIn(secondsToStart: challenge.secondsToStart, color: .accentColor)
        }
    }
    
    @ViewBuilder
    private func joinedChallengeContent(progress: ChallengeProgress) -> some View {
        
        if progress.isComplete {
            HStack {
                Image("growthcoin")
                    .resizable()
                    .frame(width: 14, height: 14)
                Text("\(progress.coinsEarned ?? 0)/\(challenge.children?.entities.items.count ?? 0) coins")
                    .typography(.bodySmall)
                    .foregroundColor(.white)
                if let completionTime = progress.completionTime {
                    ChallengeCompletedOn(completionTime: completionTime.foundationDate, color: .white)
                }
            }
        } else {
            HStack {
                HStack {
                    Image(systemName: "checkmark.circle.fill")
                        .resizable()
                        .frame(width: 14, height: 14)
                        .foregroundColor(.white)
                    Text("\(progress.completedTasksCount)/\(progress.tasks.count) tasks")
                        .typography(.bodySmall)
                        .foregroundColor(.white)
                }
                HStack {
                    Image("growthcoin")
                        .resizable()
                        .frame(width: 14, height: 14)
                    Text("\(progress.coinsEarned ?? 0)/\(challenge.children?.entities.items.count ?? 0) coins")
                        .typography(.bodySmall)
                        .foregroundColor(.white)
                }
            }
        }
        
        ChallengeProgressBar(
            totalTasksCount: progress.tasks.count,
            completedTasksCount: progress.completedTasksCount,
            isShowingCount: progress.isComplete
        )
        .padding(.top, 4)
    }
    
    
    
}
