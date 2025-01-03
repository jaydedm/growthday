import SwiftUI
import Combine
import Amplify



struct SearchNotesView: View {
    @Environment(\.dismiss) private var dismiss
    @StateObject private var viewModel = SearchNoteModel()
    @FocusState var fieldIsFocused: Bool
    
    private var isEmptyState: Bool {
        return viewModel.notes.isEmpty &&
        !viewModel.isLoading &&
        viewModel.query.isEmpty &&
        viewModel.selectedEntityType == nil &&
        !viewModel.showPinned
    }
    
    var body: some View {
        VStack() {
            SearchBar()
                .padding(.horizontal, 16)
                    .onTapGesture {
                        dismissKeyboard()
                    }
            
            EntityTypeSelector()
                .onTapGesture {
                    dismissKeyboard()
                }
            
            if isEmptyState {
                VStack(alignment: .center) {
                    Spacer()
                    Image("notes_empty")
                        .resizable()
                        .frame(width: 180, height: 180)
                    Text("No notes written yet")
                        .typography(.body)
                        .foregroundColor(Color.textSecondary)
                        .padding()
                    Spacer()
                }
            } else {
                if viewModel.isLoading && viewModel.notes.isEmpty {
                    VStack(alignment: .center) {
                        SkeletonCardView()
                        Divider().padding(.vertical,16)
                        SkeletonCardView()
                        Divider().padding(.vertical,16)
                        SkeletonCardView()
                    }.padding(.horizontal,16).padding(.top,8)
                } else if viewModel.notes.isEmpty {
                    VStack(alignment: .center) {
                        Spacer()
                        Image("notes_empty")
                            .resizable()
                            .frame(width: 180, height: 180)
                        Text(viewModel.query.isEmpty ? "No results" : "No search results for \(viewModel.query)")
                            .typography(.body)
                            .foregroundColor(Color.textSecondary)
                            .padding()
                        Spacer()
                    }.navigationTitle("Notes")
                } else {
                    NotesList()
                    
                    if viewModel.isLoading && !viewModel.notes.isEmpty {
                        SkeletonCardView()
                    }
                }
                Spacer()
            }
        }
        .toolbar { Toolbars.basic("Notes", dismiss: dismiss) }
        .environmentObject(viewModel)
        .onAppear {
            let refetchNote = UserDefaults.standard.bool(forKey: "refetch-note")
            
            if refetchNote {
                Task {
                    await viewModel.searchNotes()
                    UserDefaults.standard.removeObject(forKey: "refetch-note")
                }
            }
        }
        .onFirstAppear {
            Task {
                await viewModel.searchNotes()
            }
        }
        .track("Notes")
    }
}

struct SearchBar: View {
    @EnvironmentObject var viewModel: SearchNoteModel
    @FocusState var fieldIsFocused: Bool
    
    var body: some View {
        HStack {
            SwiftUI.Image(systemName: "magnifyingglass")
                .foregroundStyle(.neutral800)
            
            TextField("Search", text: $viewModel.query, onCommit: {
                Task {
                    await viewModel.searchNotes()
                }
            }).focused($fieldIsFocused)
                .keyboardType(.default)
                .submitLabel(.search)
                .textFieldStyle(PlainTextFieldStyle())
            
            if !viewModel.query.isEmpty {
                Button(action: {
                    Task {
                        viewModel.query = ""
                        await viewModel.searchNotes()
                    }
                }) {
                    SwiftUI.Image(systemName: "xmark.circle.fill").tint(.accent)
                }
            }
        }
        .padding()
        .background(
            RoundedRectangle(cornerRadius: 10)
                .strokeBorder()
                .foregroundStyle(fieldIsFocused ? .accent : .neutral200)
        )
    }
}

struct EntityTypeSelector: View {
    @EnvironmentObject var viewModel: SearchNoteModel
    
    private let allEntityTypes: [EntityType] = [
        .dailyfire, .replay, .courseLesson
    ]
    
    private let entityTypeMap: [EntityType: String] = [
        .dailyfire: "Daily fire",
        .replay: "Events",
        .courseLesson: "Courses"
    ]
    
    var body: some View {
        ZStack(alignment: .leading) {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack {
                    Spacer().frame(width: 50)
                    
                    Button(action: {
                        Task {
                            viewModel.selectedEntityType = nil
                            await viewModel.searchNotes()
                        }
                    }) {
                        Text("All")
                            .padding(10)
                            .font(.subheadline)
                            .background(viewModel.selectedEntityType == nil ? .blue : .neutral50)
                            .foregroundColor(viewModel.selectedEntityType == nil ? Color(UIColor.systemBackground) : .primary)
                            .cornerRadius(6)
                    }
                    
                    ForEach(allEntityTypes, id: \.self) { entityType in
                        Button(action: {
                            Task {
                                viewModel.selectedEntityType = entityType
                                await viewModel.searchNotes()
                            }
                        }) {
                            Text(entityTypeMap[entityType] ?? entityType.rawValue)
                                .padding(10)
                                .font(.subheadline)
                                .background(viewModel.selectedEntityType == entityType ? .blue : .neutral50)
                                .foregroundColor(viewModel.selectedEntityType == entityType ? Color(UIColor.systemBackground) : .primary)
                                .cornerRadius(6)
                        }
                    }
                }
            }
            NoteFilterView()
                .frame(width: 50, height: 50).background(.background)
        }
    }
}
struct NotesList: View {
    @EnvironmentObject var viewModel: SearchNoteModel
    
    var body: some View {
        List($viewModel.notes) { $note in
            NoteCard(note: $note)
                .listRowSeparator(.hidden)
                .listRowInsets(EdgeInsets())
                .listRowBackground(Color.clear)
                .onAppear {
                    if note.id == viewModel.notes.last?.id {
                        viewModel.loadMoreNotes()
                    }
                }
        }
        .listStyle(PlainListStyle())
        .refreshable {
            Task {
                await viewModel.searchNotes()
            }
        }
    }
}


struct NoteFilterView: View {
    @EnvironmentObject var viewModel: SearchNoteModel
    @State private var showFilterSheet = false
    
    var body: some View {
        HStack {
            Spacer()
            
            Button(action: {
                showFilterSheet.toggle()
            }) {
                Image("filter")
                    .resizable()
                    .renderingMode(.template)
                    .foregroundColor(.textPrimary)
                    .frame(width: 24, height: 24)
                    .overlay(
                        Circle()
                            .fill(Color.orange)
                            .frame(width: 10, height: 10)
                            .offset(x: 10, y: -10)
                            .opacity(viewModel.showPinned ? 1 : 0)
                    )
            }
            .sheet(isPresented: $showFilterSheet) {
                FilterSheetView(viewModel: viewModel, isPresented: $showFilterSheet)
            }
        }.padding(.horizontal,8)
    }
}

struct FilterSheetView: View {
    @ObservedObject var viewModel: SearchNoteModel
    @Binding var isPresented: Bool
    
    var body: some View {
        VStack {
            HStack {
                Text("Filter")
                    .typography(.heading5)
                    .padding()
                
                Spacer()
                
                Button(action: {
                    isPresented = false
                }) {
                    Image(systemName: "xmark")
                        .padding().foregroundColor(Color.gray)
                }
            }
            
            Toggle("Show only pinned", isOn: $viewModel.showPinned)
                .padding()
                .onChange(of:  viewModel.showPinned) {
                    Task {
                        await viewModel.searchNotes()                        
                    }
                }
            
            Spacer()
        }.presentationDetents([.height(200)])
    }
}
