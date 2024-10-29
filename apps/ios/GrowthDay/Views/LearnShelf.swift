import SwiftUI

struct LearnShelf: View {
    var items: [any Searchable]
    var title: String? = nil
    var showAll: Bool = true
    var height: Double = 161
    var body: some View {
        VStack(alignment: .leading) {
            HStack {
                if let title {
                    Text(title)
                        .typography(.heading5)
                    
                    Spacer()
                }
                
                
                if showAll, let entityType = items.first?.entityType {
                    NavigationLink(value: LearnStackNavigationPath.viewAll(entityType: entityType)) {
                        Text("View All")
                    }.buttonStyle(.inline)
                }
            }.padding([.leading, .trailing])
            
            ScrollView(.horizontal, showsIndicators: false) {
                HStack {
                    ForEach(items.indices, id: \.self) { index in
                        if items[index].entityType == .challenge {
                            ChallengeCard(item: items[index] as! Challenge)
                        } else if items[index].entityType == .event{
                            EventCard(item: items[index] as! EventEntity, width: 286)
                        } else {
                            LearnCard(item: items[index])
                        }
                    }
                }
                .padding(.horizontal, 16)
            }
            .frame(height: height)
        }
    }
}
