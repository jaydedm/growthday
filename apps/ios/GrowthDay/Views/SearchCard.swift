import SwiftUI

struct SearchCard: View {
    var searchItem: MediaItem
    
    var body: some View {
        if searchItem.images.items.isEmpty { EmptyView() }
        
        HStack {
            if let urlString = searchItem.images.items.first?.url, let url = URL(string: urlString) {
               ZStack {
                   AsyncImage(url: url) { phase in
                       switch phase {
                       case .success(let image):
                           image.resizable()
                               .aspectRatio(contentMode: .fill)
                       case .empty:
                           ProgressView()
                       default:
                           EmptyView()
                       }
                   }
                   .frame(width: 160, height: 90)
                   .clipShape(RoundedRectangle(cornerRadius: 8))
               }
                
                Text(searchItem.title)
                    .typography(.heading6)
           }
        }
    }
}
