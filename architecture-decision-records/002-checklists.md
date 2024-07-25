# Checklists Architecture

## Models
The following represent the database models and enums for checklists:
```mermaid
erDiagram
    ItemCompletion {
        string itemId
        boolean completed
        boolean deleted
    }
    Checklist {
        string date PK
        string owner
        ItemCompletion[] items
    }
    ChecklistItem {
        string id PK
        string owner
        string title
        string date
        string endDate
        DayOfWeek weekday
        ItemFrequency frequency
    }
    DayOfWeek {
        string NONE
        string SUNDAY
        string MONDAY
        string TUESDAY
        string WEDNESDAY
        string THURSDAY
        string FRIDAY
        string SATURDAY
    }
    ItemFrequency {
        string NONE
        string DAILY
        string WEEKLY
    }
    Checklist }o--|{ ItemCompletion : "has many"
    ChecklistItem ||--o{ DayOfWeek : "has one"
    ChecklistItem ||--o{ ItemFrequency : "has one"
    ItemCompletion ||--|| ChecklistItem : "has one"
```

### Checklist
The Checklist model stores references to checklist items by `itemId` that will appear per selected calendar date, tracking when the items have been soft `delete`d or `completed`.

### ChecklistItem
The ChecklistItem model stores the `title`, recurrence `frequency` using the `ItemFrequency` enum, and if set to weekly recurrence, a `weekday` using the `DayOfWeek` enum.  As `frequency` and `weekday` are used specifically in queries for checklist items, they cannot be `undefined`, therefore `NONE` options are set in both enums.

