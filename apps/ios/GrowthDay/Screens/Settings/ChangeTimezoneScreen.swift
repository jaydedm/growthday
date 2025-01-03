import SwiftUI

struct ChangeTimezoneScreen: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(AlertPopupModel.self) private var alertPopup
    
    @State private var timezone = ""
    @State private var originalTimezone = ""
    @State private var errorMessage: String? = nil
    
    @FocusState private var isTimezoneFocused: Bool
    
    var body: some View {
        VStack {
            Form {
                if let errorMessage = errorMessage {
                    Text(errorMessage)
                        .typography(.bodySmall)
                        .foregroundStyle(.red)
                }
                TimezonePicker(selectedTimezone: $timezone)
            }
            .formStyle(.columns)
            
            Spacer()
        }
        .padding(.top, 24)
        .toolbar {
            Toolbars.settingsToolbar(
                "Change Time Zone",
                dismiss: dismiss,
                buttonTitle: "Save",
                onPress: handleSave,
                isDisabled: timezone == originalTimezone || timezone.isEmpty
            )
        }
        .onAppear(perform: loadOriginalTimezone)
        .onTapGesture { dismissKeyboard() }
        .track("Change Time Zone")
    }
    
    private func loadOriginalTimezone() {
        originalTimezone = authSession.user?.timezone ?? ""
        timezone = originalTimezone
    }
    
    @MainActor
    private func handleSave() {
        errorMessage = nil
        
        guard !timezone.isEmpty else {
            withAnimation { errorMessage = "Please enter a valid timezone." }
            return
        }
        
        Task {
            await authSession.updateAttribute(attributeName: .zoneInfo, value: timezone)
            authSession.user?.timezone = timezone
            dismiss()
        }
    }
}
