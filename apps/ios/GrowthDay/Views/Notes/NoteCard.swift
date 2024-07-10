import SwiftUI
import Amplify

struct NoteCard: View {
    @Binding var note: Note
    @EnvironmentObject var viewModel: SearchNoteModel
    
    private var formattedDate: String {
        let formatter = DateFormatter()
        formatter.dateFormat = "MMMM d, YYYY"
        
        if let createdAt = note.createdAt?.foundationDate {
            return formatter.string(from: createdAt)
        }
        return ""
    }
    
    var body: some View {
        NavigationLink(destination: NoteDetailView(note: $note, viewModel: viewModel)) {
            VStack(alignment: .leading) {
                NoteEntityCard(note: note, showPin: true, showChevron: false)
                Text(note.content)
                    .typography(.body)
                    .lineLimit(4)
                    .truncationMode(.tail)
                    .padding(.bottom, 4)
                
                
                Text(formattedDate)
                    .font(.caption)
                    .foregroundColor(.secondary)
                
                Spacer()
                Divider().padding(.vertical, 16)
            }.multilineTextAlignment(.leading)
        }
        .foregroundColor(.primary)
        .frame(maxWidth: .infinity)
        .padding(.horizontal)
        
    }
}
