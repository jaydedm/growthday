import SwiftUI

struct ChecklistCard: View {
    var body: some View {
        NavigationLink(destination: ChecklistScreen()) {
            HStack {
                VStack(alignment: .leading) {
                    Text("Checklist")
                        .typography(.heading5)
                        .fontWeight(.regular)
                        .foregroundStyle(.textPrimary)
                    Text("Create your checklist for today")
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
                Image("dashboard_checklist")
                    .resizable()
                    .aspectRatio(contentMode: .fill)
            }
            .cornerRadius(12)
        }
        .padding(.bottom, 20)
    }
}
