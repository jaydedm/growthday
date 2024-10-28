import SwiftUI
import BrazeUI
import Kingfisher

struct HeroCarousel: View {
    @State var viewModel = ViewModel()
    
    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            HStack {
                ForEach(viewModel.tabBarItems, id: \.text) { tabBarItem in
                    let foregroundstyle = viewModel.selectedTabBarItem == tabBarItem ? Color.white : .textSecondary
                    let backgroundColors = viewModel.selectedTabBarItem == tabBarItem ? [Color.dailyFireLightOrange, .dailyFireDarkOrange] : [.neutral100]
                    
                    
                    Button(action: {
                        withAnimation {
                            viewModel.selectedTabBarItem = tabBarItem
                        }
                    }) {
                        Text(tabBarItem.text)
                            .padding(.vertical, 8)
                            .padding(.horizontal, 12)
                            .foregroundStyle(foregroundstyle)
                            .fontWeight(.semibold)
                            .typography(.body)
                            .background(
                                LinearGradient(
                                    gradient: Gradient(colors: backgroundColors),
                                    startPoint: .topLeading,
                                    endPoint: .bottomTrailing
                                )
                            )
                            .clipShape(RoundedRectangle(cornerRadius: 10))
                    }
                }
                
                Spacer()
            }
            .padding(.leading, 16)
            
            if viewModel.selectedTabBarItem == viewModel.tabBarItems[0] {
                BrazeShelf()
            } else {
                LearnShelf(items: viewModel.recentlyPlayed, showAll: false, height: 132)
            }
        }
        .task {
            await viewModel.fetchRecentlyPlayed()
        }
    }
}
