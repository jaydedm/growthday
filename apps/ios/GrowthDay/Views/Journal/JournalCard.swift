import SwiftUI

struct JournalCard: View {
    let journal: Journal
    private static var dateFormatter: DateFormatter {
        let formatter = DateFormatter()
        formatter.dateFormat = "MMMM d, YYYY"
        return formatter
    }

    private var formattedDate: String {
        let createdAt = journal.datetime.foundationDate
        return JournalCard.dateFormatter.string(from: createdAt)
    }

    private var questions: [String] {
        if let customPrompts = journal.customPrompts, !customPrompts.isEmpty {
            return customPrompts.compactMap { $0?.trimmingCharacters(in: .whitespaces) }
        }
        return journalPromptQuestions[journal.journalType] ?? []
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            headerView
            JournalTypeChip(journalType: journal.journalType)
            responsesView
        }
        .padding()
        .background(Color(UIColor.systemBackground))
        .cornerRadius(8)
        .padding(.horizontal)
        .padding(.vertical, 4)
    }

    private var headerView: some View {
        HStack {
            Text(formattedDate)
                .typography(.caption)
                .foregroundColor(.gray)
            Spacer()
            Image(systemName: "chevron.right")
                .foregroundColor(.gray)
        }
    }
    private var responsesView: some View {
        ForEach(Array(zip(questions.indices, journal.responses ?? [])), id: \.0) { index, response in
            if let response = response, !response.isEmpty {
                VStack(alignment: .leading, spacing: 5) {
                    if index < questions.count && !questions[index].isEmpty {
                        Text(questions[index])
                            .typography(.subHeading2)
                            .padding(.bottom, 2)
                    }
                    Text(response)
                        .typography(.body)
                        .lineLimit(4)
                        .truncationMode(.tail)
                }
                .padding(.vertical, 2)
            }
        }
    }
}
