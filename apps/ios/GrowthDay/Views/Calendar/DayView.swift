import SwiftUI
import Foundation

struct DayView: View {
    let date: Date
    let selectedDate: Date
    let handleTap: (Date) -> Void
    let currentDate = Date()
    
    var body: some View {
        ZStack {
            Rectangle()
                .fill(isCurrentDate ? .neutral50 : .clear)
                .frame(maxHeight: .infinity)
            VStack(spacing: 4) {
                Text(date.formatted(Date.FormatStyle().weekday(.short)))
                    .typography(.body)
                    .foregroundColor(dayTextColor)
                
                ZStack {
                    Circle()
                        .fill(bubbleColor)
                        .frame(width: 32, height: 32)
                    
                    Text(String(Calendar.current.component(.day, from: date)))
                        .typography(.body)
                        .foregroundColor(numberColor)
                }
            }
        }
        .frame(maxHeight: .infinity)
        .disabled(!isActive)
        .onTapGesture {
            if (isActive) {
                handleTap(date)
            }
        }
    }
    
    private var isActive: Bool {
        return DeveloperFeatureFlag.isEnabled(.futureChecklists) || !isFutureDate
    }
    
    private var isCurrentDate: Bool {
        Calendar.current.isDate(currentDate, inSameDayAs: date)
    }
    
    private var isSelected: Bool {
        Calendar.current.isDate(selectedDate, inSameDayAs: date)
    }
    
    private var isFutureDate: Bool {
        Calendar.current.isDateAfterToday(date)
    }
    
    private var dayTextColor: Color {
        if isSelected {
            return .accentColor
        } else if isActive {
            return .textPrimary
        } else {
            return .textSecondary.opacity(0.5)
        }
    }
    
    private var bubbleColor: Color {
        isSelected ? .accentColor : .clear
    }
    
    private var numberColor: Color {
        if isSelected {
            return .backgroundSecondary
        } else if isActive {
            return .textPrimary
        } else {
            return .textSecondary.opacity(0.5)
        }
    }
}
