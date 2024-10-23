import SwiftUI

struct EveningReflectionCard: View {
    var body: some View {
        NavigationLink(destination: LifeScoresScreen()) {
            HStack {
                VStack(alignment: .leading) {
                    Text("Evening Reflection")
                        .typography(.heading5)
                        .fontWeight(.regular)
                        .foregroundStyle(.textPrimary)
                    Text("Score your day & capture gratitude")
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
                Image("dashboard_evening_journal")
                    .resizable()
                    .aspectRatio(contentMode: .fill)
            }
            .cornerRadius(12)
        }
    }
}
