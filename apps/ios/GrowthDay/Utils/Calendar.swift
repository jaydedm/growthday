import SwiftUI
import EventKit

struct CalendarEvent: Identifiable {
    let id: String
    let title: String
    let startDate: Date
    let endDate: Date
    let description: String
    
    // Requests calendar access and adds the event
    func requestCalendarAccess() async -> Bool {
        let eventStore = EKEventStore()
        
        do {
            // Request write-only access to calendar events
            let accessGranted = try await eventStore.requestWriteOnlyAccessToEvents()
            if accessGranted {
                return await addEvent(to: eventStore)
            } else {
                return false
            }
        } catch {
            print("Error requesting access to calendar: \(error)")
            return false
        }
    }
    
    // Adds the event to the user's calendar with an alarm
    private func addEvent(to eventStore: EKEventStore) async -> Bool {
        let calendarEvent = EKEvent(eventStore: eventStore)
        calendarEvent.title = self.title
        calendarEvent.startDate = self.startDate
        calendarEvent.endDate = self.endDate
        calendarEvent.notes = self.description
        calendarEvent.calendar = eventStore.defaultCalendarForNewEvents
        
        // Add a reminder 15 minutes before the event
        let alarm = EKAlarm(relativeOffset: -900) // 15 minutes before start
        calendarEvent.addAlarm(alarm)
        
        do {
            try eventStore.save(calendarEvent, span: .thisEvent)
            print("Event added to calendar successfully.")
            return true
        } catch {
            print("Error saving event to calendar: \(error)")
            return false
        }
    }
    
    
}

extension EKEventStore {
    // Async wrapper for requesting write-only access to events
    func requestWriteOnlyAccessToEvents() async throws -> Bool {
        return try await withCheckedThrowingContinuation { continuation in
            self.requestWriteOnlyAccessToEvents { granted, error in
                if let error = error {
                    continuation.resume(throwing: error)
                } else {
                    continuation.resume(returning: granted)
                }
            }
        }
    }
}
