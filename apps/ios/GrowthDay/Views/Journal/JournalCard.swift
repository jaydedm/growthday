import SwiftUI

struct JournalCard: View {
    @Binding var journal: Journal
    @Environment(SearchJournalModel.self) var viewModel

    private var questions: [String] {
        if let customPrompts = journal.customPrompts, !customPrompts.isEmpty {
            return customPrompts.compactMap { $0?.trimmingCharacters(in: .whitespaces) }
        }
        return journalPromptQuestions[journal.journalType] ?? []
    }

    var body: some View {
        ZStack {
            VStack(alignment: .leading, spacing: 10) {
                headerView
                JournalTypeChip(journalType: journal.journalType)
                JournalResponseListView(questions: questions, responses: journal.responses?.compactMap { $0 } ?? [], lineLimit: 4)
            }
            .padding()
            .background(Color(UIColor.systemBackground))
            .cornerRadius(8)
            .padding(.horizontal)
            .padding(.vertical, 4)
            .foregroundColor(.primary)
            .allowsHitTesting(false)
            NavigationLink(destination: JournalDetail(journal: $journal, viewModel: viewModel)) {
                EmptyView()
            }
            .opacity(0)
        }
    }


    private var headerView: some View {
        HStack {
            Text(journal.formattedDate)
                .typography(.caption)
                .foregroundColor(.gray)
            Spacer()
            Image(systemName: "chevron.right")
                .foregroundColor(.gray)
        }
    }
}




struct JournalResponseListView: View {
    var questions: [String]
    var responses: [String]
    var lineLimit: Int? = nil

    var body: some View {
            ForEach(questions.indices, id: \.self) { index in
                VStack(alignment: .leading, spacing: 5) {
                    if !questions[index].isEmpty {
                        Text(questions[index])
                            .typography(.subHeading2)
                            .padding(.bottom, 2)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    }

                    RichTextReaderView(responses[safe: index] ?? "")
                        .typography(.body)
                        .lineLimit(lineLimit)
                }
                .padding(.vertical, 2)
            }

    }
}
