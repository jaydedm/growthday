import SwiftUI

struct LearnShelf: View {
    @Environment(LearnNavigation.self) private var navigation
    var items: [any Searchable]
    var title: String
    var showAll: Bool = true
    
    var body: some View {
        VStack(alignment: .leading) {
            HStack {
                Text(title)
                    .typography(.heading5)
                Spacer()
                
//                if showAll, let entityType = items.first?.entityType {
//                    NavigationLink("View All") {
//                        ViewAllScreen(entityType: entityType)
//                    }.buttonStyle(.inline)
//                }
            }
            
            ScrollView(.horizontal, showsIndicators: false) {
                LazyHStack(spacing: .none) {
                    ForEach(items.indices, id: \.self) { index in
                        LearnCard(item: items[index])
                    }
                }
            }.frame(height: 161)
        }.padding(.bottom, 36)
    }
}
