import Foundation
import SwiftUI

struct DeveloperOptionsScreen: View {
    @Environment(\.dismiss) private var dismiss: DismissAction
    
    var body: some View {
        List {
            Section(header: SectionHeader(title: "Choose Environment, then restart")) {
                EnvironmentPicker()                
            }
            .listRowInsets(.init(top: 0, leading: 0, bottom: 0, trailing: 0))
            
            Section(header: SectionHeader(title: "Feature Flags")) {
                ForEach(DeveloperFeatureFlag.allCases, id: \.self) {
                    let visibility: Visibility = $0 == DeveloperFeatureFlag.allCases.first ? .hidden : .visible
                    
                    FeatureFlagToggle(flag: $0)
                        .listRowSeparator(visibility, edges: .top)
                }
            }
            .listRowInsets(.init(top: 0, leading: 0, bottom: 0, trailing: 0))
            
            Section(header: SectionHeader(title: "Other Tools")) {
                NavigationLink(destination: { DeepLinkTesterScreen() }) {
                    Text("Deep Link Tester")
                        .typography(.body)
                }
                .padding(.horizontal, 16)
            }
            .listRowInsets(.init(top: 0, leading: 0, bottom: 0, trailing: 0))
        }
        .listStyle(PlainListStyle())
        .background(Color(.systemGray6))
        .track("Developer Options")
        .toolbar {
          Toolbars.basic("Developer Options", dismiss: dismiss)
        }
    }
    
    @ViewBuilder
    func FeatureFlagToggle(flag: DeveloperFeatureFlag) -> some View {
        let isOn = Binding(
            get: { DeveloperFeatureFlag.isEnabled(flag) },
            set: { flag.save($0) }
        )
        
        Toggle(isOn: isOn) {
            Text(flag.label)
                .typography(.bodySmall)
        }
        .padding(.horizontal, 24)
        .padding(.vertical, 16)
        .alignmentGuide(.listRowSeparatorLeading) { _ in 0 }
    }
    
    @ViewBuilder
    func EnvironmentPicker() -> some View {
        let selectedEnvironment = Binding(
            get: { AppEnvironment.load() },
            set: { AppEnvironment.save($0) }
        )
        
        Picker("Choose Environment, then restart", selection: selectedEnvironment) {
            ForEach(AppEnvironment.allCases, id: \.self) { env in
                Text(env.displayName)
            }
        }
        .pickerStyle(.segmented)
        .padding(.horizontal, 24)
        .padding(.vertical, 16)
        .alignmentGuide(.listRowSeparatorLeading) { _ in 0}
    }
}

enum DeveloperFeatureFlag: String, CaseIterable {
    case futureChallenges
    case futureChecklists
    
    var label: String {
        switch self {
        case .futureChallenges:
            return "Future Challenge Days"
        case .futureChecklists:
            return "Future Checklist Days"
        }
    }
    
    func save(_ value: Bool) {
        UserDefaults.standard.set(value, forKey: self.rawValue)
    }
    
    static func isEnabled(_ flag: DeveloperFeatureFlag) -> Bool {
        UserDefaults.standard.bool(forKey: flag.rawValue)
    }
}
