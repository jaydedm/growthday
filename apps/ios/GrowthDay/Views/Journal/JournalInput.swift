import SwiftUI
import Kingfisher

struct JournalInput: View {
    var questions: [String]
    @Binding var responses: [String]
    @Binding var currentQuestionIndex: Int
    var saveToLocalStorage: (() -> Void)?
    var label: String? = nil
    var imageUrl: String?
    
    init(questions: [String], responses: Binding<[String]>, currentQuestionIndex: Binding<Int>, saveToLocalStorage: (() -> Void)? = nil, label: String? = nil, imageUrl: String? = nil) {
        self.questions = questions
        self._responses = responses
        self._currentQuestionIndex = currentQuestionIndex
        self.saveToLocalStorage = saveToLocalStorage
        self.label = label
        self.imageUrl = imageUrl
    }
    
    var body: some View {
        VStack(alignment: .leading) {
            ZStack {
                
                TabView(selection: $currentQuestionIndex) {
                    ForEach(Array(questions.enumerated()), id: \.offset) { index, question in
                        VStack(alignment: .leading) {
                            if let label {
                                if let imageUrl {
                                    JournalImagePrompt(label: label, imageUrl: imageUrl)
                                } else {
                                    RichTextReaderView(Binding(get: { label }, set: { _ in }))
                                        .lineLimit(10)
                                        .truncationMode(.tail)
                                }
                            } else {
                                Text(question)
                                    .typography(.subHeading2)
                            }
                            
                            ZStack(alignment: .topLeading) {
                                RichTextEditorView(
                                    content: Binding(
                                        get: { responses[safe: index] ?? "" },
                                        set: { newValue in
                                            if index < responses.count {
                                                responses[index] = newValue
                                            } else {
                                                responses.append(newValue)
                                            }
                                            saveToLocalStorage?()
                                        }
                                    ),
                                    autoFocus: index == currentQuestionIndex
                                )
                                
                                if responses[safe: index]?.isEmpty ?? true {
                                    Text("Write your thoughts...")
                                        .typography(.body)
                                        .padding(.top, 8)
                                        .padding(.leading, 6)
                                        .allowsHitTesting(false)
                                        .opacity(0.3)
                                }
                            }
                            .frame(minHeight: 32)
                            .padding(.bottom, 32)
                        }
                        .tag(index)
                    }
                }
                .tabViewStyle(PageTabViewStyle(indexDisplayMode: .never))
                .padding(.bottom, 24)
            
                if questions.count > 1{
                    VStack {
                        Spacer()
                        // Circle indicators
                        HStack(spacing: 8) {
                            ForEach(0..<questions.count, id: \.self) { index in
                                Circle()
                                    .fill(responses[safe: index]?.isEmpty == false ? Color.orange : .neutral400)
                                    .frame(width: 6, height: 6)
                                    .scaleEffect(index == currentQuestionIndex ? 1.5 : 1.0)
                                    .animation(.easeInOut, value: currentQuestionIndex)
                            }
                        }
                        .padding(.bottom, 20)
                    }
                }
            }
        }
    }
}
