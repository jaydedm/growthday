import SwiftUI

struct SearchScreen: View {
    @Environment(HomeNavigation.self) private var homeNavigation
    
    var body: some View {
        VStack {
            Text("Search Screen")
            Button("Close Screen", action: homeNavigation.goBack)
        }.padding([.leading, .trailing], 24)
        .toolbar {
            ToolbarItem(placement: .navigationBarLeading) {
                Button(action: { homeNavigation.navigate(.profile) }) {
                    HStack {
                        Image(systemName: "person.crop.circle")
                            .resizable()
                            .aspectRatio(contentMode: .fit)
                            .frame(height: 32)
                        Text("Hello, Striver!")
                    }
                }
                .foregroundColor(Color.gray)
            }
            
            ToolbarItem(placement: .navigationBarTrailing) {
                HStack {
                    Button( action: { homeNavigation.navigate(.brendonAI) }) {
                        Image("BrendonAI")
                            .resizable()
                            .aspectRatio(contentMode: .fit)
                            .frame(height: 26)
                    }
                    .foregroundColor(Color.gray)
                    Button(action: { homeNavigation.navigate(.notifications) }) {
                        Image(systemName: "bell")
                            .resizable()
                            .aspectRatio(contentMode: .fit)
                            .frame(height: 24)
                    }
                    .foregroundColor(Color.gray)
                    Button(action: { homeNavigation.navigate(.search) }) {
                        Image(systemName: "magnifyingglass")
                            .resizable()
                            .aspectRatio(contentMode: .fit)
                            .frame(height: 24)
                    }
                    .foregroundColor(Color.gray)
                }
            }
        }
    }
}

#Preview {
    SearchScreen().environment(HomeNavigation())
}
