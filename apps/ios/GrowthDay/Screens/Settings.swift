import SwiftUI

struct Settings: View {
    @Environment(\.dismiss) private var dismiss
    var body: some View {
        List {
            Section(header: Text("Additional info")
                .typography(.heading4)
                .padding(.bottom, 2)
            )
            {
                FeedbackSettingView()
            }
        }
        .listStyle(PlainListStyle())
        .background(Color(.systemGray6))
        .toolbar {
            Toolbars.basic("Settings", dismiss: dismiss)
        }
    }
}


struct Settings_Previews: PreviewProvider {
    static var previews: some View {
        Settings()
    }
}
