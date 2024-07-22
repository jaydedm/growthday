import SwiftUI


struct JournalTypeChip: View {
    let journalType: JournalType
    
    var body: some View {
        HStack {
            JournalTypeIcon(journalType: journalType)
            Text(journalType.text)
                .typography(.body)
        }
        .padding(.horizontal, 8)
        .padding(.vertical, 6)
        .background(.neutral50)
        .cornerRadius(4)
    }
}

struct JournalTypeIcon: View {
    let journalType: JournalType
    
    var body: some View {
        if let iconName = journalType.iconName{
            Image(systemName: iconName)
                .resizable()
            .frame(width: 20, height: 20)}
    }
}
