import SwiftUI
import Amplify
import Kingfisher

struct ChallengeDayAndJoinCount: View {
    var item: Challenge
    
    @State private var socialProofData: SocialProof? = nil
    
    var body: some View {
        VStack {
            HStack(spacing: 16) {
                if let days = item.children?.entities.items.count, days > 0 {
                    HStack(spacing: 4) {
                        Image(systemName: "clock")
                        Text("\(days) day\(days > 1 ? "s" : "")")
                    }
                }
                
                if let joinCount = socialProofData?.joinCount, joinCount > 0 {
                    HStack(spacing: 4) {
                        Image(systemName: "person")
                        Text("\(joinCount.formatted()) joined")
                    }
                }
            } .task {
                await getSocialProofData()
            }
            
        }
    }
    
    func getSocialProofData() async {
        socialProofData = await GrowthDayAPI.query(request: GraphQLRequest<SocialProof>.get(SocialProof.self, byIdentifier: .identifier(parentId: item.id))) ?? nil
    }
}
