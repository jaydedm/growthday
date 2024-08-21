import SwiftUI

struct Settings: View {
    @Environment(\.dismiss) private var dismiss
    
    var body: some View {
        List {
            Group {
                AccountInfoView()
                
                Rectangle()
                    .fill(.neutral200)
                    .frame(width: UIScreen.main.bounds.width, height: 10)
                
                FeedbackView()
            }
            .listSectionSeparator(.hidden)
        }
        .listRowSpacing(16)
        .listStyle(PlainListStyle())
        .background(.white)
        .toolbar {
            Toolbars.basic("Settings", dismiss: dismiss)
        }
    }
}


struct Settings_Previews: PreviewProvider {
    static var previews: some View {
        NavigationStack {
            Settings()
        }
    }
}
