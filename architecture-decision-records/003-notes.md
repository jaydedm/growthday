# Notes
The note model is attached to an Entity Model.
```mermaid
erDiagram
    Asset {
        string locator
        string title
        AssetType assetType
        id entityId
        Entity entity
    }
    AssetType {
        string AUDIO_URL
        string PDF_URL
        string VIDEO_URL
        string VIMEO_ID
        string WISTIA_ID
        string YOUTUBE_ID
    }
    Note {
        string id PK
        string content 
        boolean pinned
        integer entityPosition
        EntityType entityType
        id entityId
    }
    EntityType {
        string DAILYFIRE
        string REPLAY
        string FEATURED_VIDEO
        string COURSE_LESSON
        string COURSE_CHAPTER
        string COURSE
        string EVENT
    }
    EntityLiveState {
        string UPCOMING
        string LIVE
        string ENDED
        string ON_DEMAND
        string REDIRECT
    }
    EntityVisibility {
        string PUBLIC
        string PRIVATE
        string UNLISTED
    }
    EntityShareContent {
        string title
        string description
        EntityImage[] images
    }
    EntityImage {
        integer height
        integer width
        EntityImageType imageType
        url url
    }
    EntityImageType {
        string BACKGROUND
        string BANNER
        string LANDSCAPE
        string PORTRAIT
        string THUMBNAIL
        string TITLE
        string ENDED_BANNER
        string REPLAY_BANNER
    }
    EntityTag {
        id entityId
        id tagId
        Entity entity
        Tag tag
    }
    Entity {
        id slugId PK
        EntityType entityType
        string title
        string description
        date publishAt
        date validUntil
        EntityLiveState liveState
        datetime startTime
        integer duration
        id redirectId
        EntityVisibility visibility
        EntityShareContent shareContent
        EntityImage[] images
        Asset[] assets
        EntityTag[] tags
        integer order
        id rootSlugId
        EntityRelations children
        id parentId
        EntityRelations parent
    }
    Tag {
        string name
        EntityTag[] entities
    }
    Asset ||--o{ AssetType : "has one"
    Note ||--o{ EntityType : "has one"
    Note ||--o{ Entity : "has one"
    Entity ||--o{ EntityType : "has one"
    Entity ||--o{ EntityLiveState : "has one"
    Entity ||--o{ EntityVisibility : "has one"
    Entity ||--o{ EntityShareContent : "has one"
    Entity}o--|| EntityTag : "has zero or more"
    Entity}o--o{ EntityImage : "has zero or more"
    Entity}o--|| Asset : "has zero or more"
    EntityImage ||--o{ EntityImageType : "has one"
    Tag}o--|| EntityTag : "has zero or more"

```


## Create Note
```mermaid
sequenceDiagram
    title Striver Creates Daily Fire Note
    participant Striver
    participant Dashboard
    participant NotesCache
    participant CreateNote
    participant DynamoDB
    participant OpenSearch

    note over Striver,OpenSearch: Striver navigates to the Dashboard and creates a Daily Fire Note.
    Striver->>Dashboard: Navigate to /
    Dashboard->>CreateNote: Enter Note In Daily Fire
    par
        CreateNote-->>NotesCache: Note added to cache
    and
        CreateNote->>DynamoDB: Create Note In Database
    end
    NotesCache-->>Dashboard: Note displays to the Dashboard

    loop OpenSearch watches for changes
        DynamoDB-->>OpenSearch: Change detected in Notes
    end

    Note right of OpenSearch: Takes several seconds for indexing
```

## Search Notes
```mermaid
sequenceDiagram
    title Striver Searches Notes
    participant Striver
    participant Notes
    participant SearchNotesQuery
    participant OpenSearch

    Striver->>Notes: Navigates to /notes
    Notes->>SearchNotesQuery: Perform search on Notes
    alt Notes Indexed
        SearchNotesQuery->>OpenSearch: Fetch current notes
        OpenSearch-->>Notes: Return all notes
        Notes-->>Striver: Display notes
    else Notes Not Indexed
        SearchNotesQuery->>OpenSearch: Fetch current notes
        OpenSearch-->>Notes: Return no notes found
        Notes-->>Striver: Display no notes message
    end
    
```

## Current Limitations

### Created Note Not Visible
If a Striver creates a Note on the Dashboard, then navigates to the Note list page, the note appearing is dependent on the completion of OpenSearch indexing of the new Note.
```mermaid
sequenceDiagram
    title Created Note Not Visible
    participant Striver
    participant Dashboard
    participant NotesPage
    participant DynamoDB
    participant OpenSearch

    note over Striver,OpenSearch: Striver navigates to the Dashboard and creates a Daily Fire Note.
    Striver->>Dashboard: Navigate to /
    Dashboard->>DynamoDB: Create Note

    loop OpenSearch watches for changes
        DynamoDB-->>OpenSearch: Change detected in Notes
    end

    Note right of OpenSearch: Takes several seconds for indexing

    note over Striver,OpenSearch: Striver navigates to the Notes Page and note isn't visible.
    Striver->>NotesPage: Navigates to /notes
    NotesPage->>OpenSearch: Perform search on Notes
    OpenSearch-->>NotesPage: Return no notes found
    NotesPage-->>Striver: Display no notes message
    
```

### Updated Note Not Visible
If a Striver updates a Note, then switches a filter or search query on the page, the note appearing in the latest version is dependent on the completion of OpenSearch indexing of the updated Note.
```mermaid
sequenceDiagram
    title Updated Note Not Visible
    participant Striver
    participant NotesPage
    participant DynamoDB
    participant OpenSearch

    note over Striver,OpenSearch: Striver navigates to the Notes Page and updates a Note.
    Striver->>NotesPage: Navigate to /notes
    NotesPage->>DynamoDB: Update Note

    loop OpenSearch watches for changes
        DynamoDB-->>OpenSearch: Change detected in Notes
    end

    Note right of OpenSearch: Takes several seconds for indexing

    note over Striver,OpenSearch: Striver refreshes page or changes query filter leads to updated Note not being visible.
    NotesPage->>OpenSearch: Perform updated search on Notes
    OpenSearch-->>NotesPage: Return no notes found
    NotesPage-->>Striver: Display no notes message
    
```

### Why Not Update With Optimistic UI?
Typically with optimistic UI, the UI is updated with the expectation that the next query will return the same result if no error is thrown.
```mermaid
sequenceDiagram
    title Optimistic UI With DynamoDB
    participant Striver
    participant UI
    participant Query Or Mutation
    participant Cache
    participant DynamoDB

    Striver->>UI: Navigates
    UI->>Query Or Mutation: Triggers
    par
        Query Or Mutation->>Cache: Update Cache
    and
        Query Or Mutation->>DynamoDB: Update Database
    end

    Cache-->>UI: Update UI
    UI-->>Striver: Display Optimistic Update
    
    note over Striver,DynamoDB: On settled or next query
    DynamoDB-->>Cache: Return Results
    Cache-->>UI: Update UI
    UI-->>Striver: Display Actual Update

```

In the case with the above two issues with notes, it is not known if the next query will return the same results as the optimistic ui update.
```mermaid
sequenceDiagram
    title Optimistic UI With OpenSearch
    participant Striver
    participant UI
    participant Query Or Mutation
    participant Cache
    participant OpenSearch

    Striver->>UI: Navigates
    UI->>Query Or Mutation: Triggers
    par
        Query Or Mutation->>Cache: Update Cache
    and
        Query Or Mutation->>OpenSearch: Update OpenSearch
    end
    Note right of OpenSearch: Takes several seconds for indexing

    Cache-->>UI: Update UI
    UI-->>Striver: Display Optimistic Update
    
    note over Striver,OpenSearch: On settled or next query
    OpenSearch-->>Cache: Overwrite Cache Results
    Note right of OpenSearch: Out Of Sync Here
    Cache-->>UI: Update UI
    UI-->>Striver: Display Actual Update

```

### OpenSearch Latency Fix Suggestions
---------------------------------------------------------------------------------------------------------------------------
| Suggestion | Meets Feature Intent | Fixes New Note | Fixes Update Note | Alpha Release Timeline | Complexity (Relative) |
|------------|----------------------|----------------|-------------------|------------------------|-----------------------|
| use list rather than search | &cross; | &check; | &check; | &check; | Low |
| split list from search | ? | &check; | &check; | &check; | Low |
| recent added cache | &check; | &check; | &check; | &check; | High |
| different UX | &check; | &check; | &check; | &cross; | High |
| token | &check; | Lazy | Lazy | &check; | Medium |

&cross; Use list rather than search.  
Replace the search functionality with list.  Seems to fail feature intent.  

&check; Split list from search.  
When notes is initially loaded, it is with a list query, meaning fix may be applied from optimistic UI on create, update.  
When the Striver interacts with the search bar, the query then shifts over to search, search results are displayed.  
In addition, feedback could be displayed to the Striver on create, update, 'Changes may take a moment to appear in search results'.

&check; Recently added cache.
When a note is created or updated, the change is stored in a recent additions cache, which is compared with search results and used to updated search results to match expectations.  Concerns were expressed the need for complexity surrounding keeping state or cache of difference between UI and OpenSearch.

&cross; Different UX  
The OpenSearch latency was not visible as part of the initial design and UX considerations.  The idea that design could take another look at the intent, alongside the affordances of search, and create another UX that is more in alignment with the latency may better serve the Striver in the long term, but in the short term doesn't match the current release plan or schedule.

&check; Refresh Token  
The idea behind this strategy calls to question whether the immediate update is necessary, instead going in the direction of lazy updates. When a Striver creates or updates a record that would trigger the latency issue, a refresh timestamp in local or session storage is created, representing when another query should be called to reconcile the newly indexed data.

