import SwiftUI
import Amplify

struct NoteCard: View {
    @Binding var note: Note
    @EnvironmentObject var viewModel: SearchNoteModel
    @State var linkIsActive: Bool = false
    
    private var formattedDate: String {
        guard let date = note.createdAt?.foundationDate else { return "" }

        let formatter = DateFormatter()
        formatter.dateFormat = "MMMM d, yyyy" 

        return formatter.string(from: date)
    }
    
    var body: some View {
        ZStack {
            NavigationLink(destination: NoteDetailView(note: $note, viewModel: viewModel), isActive: $linkIsActive)  {
            }.opacity(0)
            
            VStack(alignment: .leading) {
                if note.parentType == .meetup{
                    NoteMeetupCard(note: note, showPin: true, showChevron: false, isTappable: false)
                }else{
                    NoteEntityCard(note: note, showPin: true, showChevron: false, isTappable: false)
                }
                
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
