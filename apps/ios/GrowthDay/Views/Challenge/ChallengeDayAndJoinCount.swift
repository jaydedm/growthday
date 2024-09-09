import SwiftUI
import Amplify
import Kingfisher

struct ChallengeDayAndJoinCount: View {
    var item: Challenge

    @State private var animatedJoinCount: Int? = nil

    var body: some View {
        VStack {
            HStack(spacing: 16) {
                if let days = item.children?.entities.items.count, days > 0 {
                    HStack(spacing: 4) {
                        Image(systemName: "clock")
                        Text("\(days) day\(days > 1 ? "s" : "")")
                    }
                }

                HStack(spacing: 4) {
                    if let joinCount = animatedJoinCount, joinCount > 0 {
                        Image(systemName: "person")
                        Text("\(joinCount.formatted()) joined")
                            .transition(.opacity)
                    }
                }
            }
            .task {
                await getSocialProofData()
            }
        }
    }
    
    @MainActor
    func getSocialProofData() async {
        let data = await GrowthDayAPI.query(request: GraphQLRequest<SocialProof>.get(SocialProof.self, byIdentifier: .identifier(parentId: item.id)))
        
        if let joinCount = data??.joinCount {
            withAnimation(.easeInOut(duration: 0.5)) {
                animatedJoinCount = joinCount
            }
        }

    }
}
