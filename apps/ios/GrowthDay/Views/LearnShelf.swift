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
                
                if showAll, let entityType = items.first?.entityType {
                    NavigationLink("View All") {
                        ViewAllScreen(entityType: entityType)
                    }.buttonStyle(.inline)
                }
            }.padding([.leading, .trailing])
            
            ScrollView(.horizontal, showsIndicators: false) {
                LazyHStack(spacing: .none) {
                    Spacer().frame(width: 12)
                    ForEach(items.indices, id: \.self) { index in
                        LearnCard(item: items[index])
                    }
                    Spacer().frame(width: 12)
                }
            }.frame(height: 161)
        }.padding(.bottom, 36)
    }
}
