import SwiftUI

struct LearnShelf: View {
    @Environment(LearnNavigation.self) private var navigation
    var items: [any Searchable]
    var title: String
    var showAll: Bool = true
    var height: Double = 161
    var body: some View {
        VStack(alignment: .leading) {
            HStack {
                Text(title)
                    .typography(.heading5)
                Spacer()
                
                if showAll, let entityType = items.first?.entityType {
                    NavigationLink("View All") {
                        if entityType == .challenge{
                            ChallengeViewAllScreen()
                        }else{
                            ViewAllScreen(entityType: entityType)
                        }
                    }.buttonStyle(.inline)
                }
            }.padding([.leading, .trailing])
            
            ScrollView(.horizontal, showsIndicators: false) {
                LazyHStack(spacing: .none) {
                    Spacer().frame(width: 12)
                    ForEach(items.indices, id: \.self) { index in
                        if items[index].entityType == .challenge{
                            ChallengeCard(item: items[index] as! Challenge)
                        } else {
                            LearnCard(item: items[index])
                        }
                    }
                    Spacer().frame(width: 12)
                }
            }.frame(height: height)
        }.padding(.bottom, 36)
    }
}
