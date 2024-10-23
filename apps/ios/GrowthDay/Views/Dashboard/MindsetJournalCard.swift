import SwiftUI

struct MindsetJournalCard: View {
    var body: some View {
        NavigationLink(destination: JournalCreate(viewModel: ListJournalModel())) {
            HStack {
                VStack(alignment: .leading) {
                    Text("Today's Mindset")
                        .typography(.heading5)
                        .fontWeight(.regular)
                        .foregroundStyle(.textPrimary)
                    Text("Fill out today's prompt")
                        .multilineTextAlignment(.leading)
                        .typography(.bodySmall)
                        .foregroundStyle(.textSecondary)
                    Spacer(minLength: 40)
                }
                
                Spacer()
            }
            .frame(maxWidth: .infinity)
            .padding()
            .background {
                Image("dashboard_journal")
                    .resizable()
                    .aspectRatio(contentMode: .fill)
            }
            .cornerRadius(12)
        }
        .padding(.bottom, 20)
    }
}
