import SwiftUI
import Amplify
import Kingfisher

struct ChallengeCard: View {
    var item: Challenge
    var index: Int?
    var parentId: String?
    
    var body: some View {
        VStack {
            if let url = item.imagePortraitUrl {
                
                NavigationLink(value: LearnStackNavigationPath.challengeDetail(challengeId: item.id)) {
                    ZStack(alignment: .bottom) {
                        KFImage(url)
                            .resizable()
                            .placeholder {
                                ProgressView()
                            }
                            .aspectRatio(contentMode: .fill)
                            .frame(width: 286, height: 381)
                            .clipShape(RoundedRectangle(cornerRadius: 8))
                        
                        VStack{
                            ChallengeDayAndJoinCount(item: item)
                                .typography(.body)
                                .padding(.bottom, 4)
                            
                            if item.isInFuture {
                                ChallengeUnlocksIn(secondsToStart: item.secondsToStart, color: .accentColor)
                                
                            }
                        }
                        .foregroundColor(.white)
                        .padding(.vertical, 12)
                        .frame(maxWidth: .infinity)
                        .background(Color.black.opacity(0.4))
                        
                    }
                    .simultaneousGesture(TapGesture().onEnded(trackClick))
                    .clipShape(RoundedRectangle(cornerRadius: 8))
                    
                }
                .onFirstAppear {
                    Analytics.track(
                        event: ElementVisible(
                            id: item.id,
                            type: .card,
                            index: index,
                            parentId: parentId,
                            name: item.title,
                            interactionSessionId: item.recommendationId
                        )
                    )
                }
            }
        }
    }
    
    private func trackClick() {
        Analytics.track(event: Click(
            id: item.id,
            type: .card,
            index: index,
            parentId: parentId,
            interactionSessionId: item.recommendationId,
            name: item.title
        ))
    }
}
