import SwiftUI
import Amplify

struct NoteCard: View {
    @Binding var note: Note
    @EnvironmentObject var viewModel: SearchNoteModel
    @State var linkIsActive: Bool = false
    
    private var formattedDate: String {
        let formatter = DateFormatter()
        formatter.dateFormat = "MMMM d, YYYY"
        
        if let createdAt = note.createdAt?.foundationDate {
            return formatter.string(from: createdAt)
        }
        return ""
    }
    
    var body: some View {
        
        ZStack {
            NavigationLink(destination: NoteDetailView(note: $note, viewModel: viewModel), isActive: $linkIsActive)  {
            }.opacity(0)
            
            VStack(alignment: .leading) {
                NoteEntityCard(note: note, showPin: true, showChevron: false, isTappable: false)
                RichTextReaderView($note.content)
                    .lineLimit(4)
                    .truncationMode(.tail)
                    .padding(.bottom, 4)
                
                
                Text(formattedDate)
                    .font(.caption)
                    .foregroundColor(.secondary)
                
                Spacer()
                Divider().padding(.top, 16)
            }
            .multilineTextAlignment(.leading)
            
        }
        .padding(.horizontal)
        .padding(.top, 16)
        .contentShape(Rectangle())
        .onTapGesture{
            linkIsActive = true
        }
    }
}
