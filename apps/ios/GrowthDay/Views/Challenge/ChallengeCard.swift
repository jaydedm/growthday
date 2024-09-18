import SwiftUI
import Amplify
import Kingfisher

struct ChallengeCard: View {
    var item: Challenge
    
    var body: some View {
        VStack {
            if let url = item.imagePortraitUrl {
                
                NavigationLink(value: LearnStackNavigationPath.challengeDetail(challengeId: item.slugId)) {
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
                    .clipShape(RoundedRectangle(cornerRadius: 8))
                    
                }
            }
        }
    }
    
    
}
