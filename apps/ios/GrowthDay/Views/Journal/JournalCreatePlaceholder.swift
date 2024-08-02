import SwiftUI
import Amplify

struct JournalCreatePlaceholder: View {
    @State var journalTypes: [any Filterable] = JournalType.allCases
    @State var selectedItem: any Filterable = JournalType.custom
    
    var body: some View {
        ZStack {
            VStack(alignment: .leading) {
                FilterBar(selectedItem: $selectedItem, filterItems: $journalTypes)
                    .allowsHitTesting(false)
                    .padding([.top, .trailing], 16)
                
                ZStack(alignment: .topLeading) {
                    Text("Write your thoughts...")
                        .foregroundStyle(.textPrimary)
                }
                .opacity(0.3)
                .padding(.horizontal, 16)
                .frame(height: 80)
                
                HStack {
                    Image(systemName: "photo.badge.plus")
                        .resizable()
                        .frame(width: 24, height: 20)
                        .foregroundColor(.gray)
                    Spacer()
                    Button(action: {}) {
                        Text("Submit")
                    }
                    .padding(.horizontal, 8)
                    .padding(.vertical, 2)
                    .cornerRadius(8)
                    .disabled(true)
                }
                .padding()
            }
            .background(Color(UIColor.systemBackground))
            .cornerRadius(8)}        .padding(.horizontal, 16)
            .padding(.vertical, 8)
            .allowsHitTesting(false) // Disable all interactions for the entire view
    }
}

struct ContentView_Previews: PreviewProvider {
    static var previews: some View {
        JournalCreatePlaceholder()
    }
}
