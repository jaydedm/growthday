import SwiftUI

struct ChallengeCompletedOn: View {
    var completionTime: Date
    var color: Color = .primary

    var body: some View {
        HStack(spacing: 4) {
            Image(systemName: "clock")
                .font(.system(size: 15))
            Text("Completed \(completionTime, formatter: DateFormatter.shortDateFormatter)")
                .typography(.bodySmall)
                .foregroundColor(color)
        }
    }
}
