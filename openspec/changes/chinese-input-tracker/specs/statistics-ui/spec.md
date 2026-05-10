## ADDED Requirements

### Requirement: Display statistics page

The system SHALL display a statistics page when the user opens statistics.html.

#### Scenario: Open statistics page
- **WHEN** user navigates to statistics.html
- **THEN** system displays the statistics page with all slow words and error words

#### Scenario: Load statistics data
- **WHEN** statistics page is opened
- **THEN** system loads and displays the current statistics from storage

### Requirement: Display slow words statistics

The system SHALL display aggregated slow words statistics grouped by word and domain.

#### Scenario: Show slow words list
- **WHEN** statistics page is opened
- **THEN** system displays a list of slow words grouped by word and domain
- **AND** shows occurrence count and average delay for each group

#### Scenario: Sort slow words
- **WHEN** displaying slow words list
- **THEN** system sorts by occurrence count in descending order

#### Scenario: Handle no slow words
- **WHEN** no slow words have been recorded
- **THEN** system displays "暂无慢字统计" message

### Requirement: Display error words statistics

The system SHALL display aggregated error words statistics grouped by word and domain.

#### Scenario: Show error words list
- **WHEN** statistics page is opened
- **THEN** system displays a list of error words grouped by word and domain
- **AND** shows occurrence count for each group

#### Scenario: Sort error words
- **WHEN** displaying error words list
- **THEN** system sorts by occurrence count in descending order

#### Scenario: Handle no error words
- **WHEN** no error words have been recorded
- **THEN** system displays "暂无错字统计" message

### Requirement: Provide domain filter

The system SHALL allow users to filter statistics by domain.

#### Scenario: Display domain filter
- **WHEN** statistics page is opened
- **THEN** system displays a dropdown with all unique domains from the records
- **AND** includes an "All domains" option

#### Scenario: Filter by selected domain
- **WHEN** user selects a specific domain from the dropdown
- **THEN** system displays only records matching that domain

#### Scenario: Show all domains
- **WHEN** user selects "All domains" option
- **THEN** system displays records from all domains

### Requirement: Provide minimum count filter

The system SHALL allow users to filter statistics by minimum occurrence count.

#### Scenario: Display count filter
- **WHEN** statistics page is opened
- **THEN** system displays a dropdown with minimum count options (1, 3, 5, 10)

#### Scenario: Filter by minimum count
- **WHEN** user selects a minimum count threshold
- **THEN** system displays only words that appear at least that many times

### Requirement: Provide copy functionality

The system SHALL allow users to copy individual word records to clipboard.

#### Scenario: Copy word record
- **WHEN** user clicks the "Copy" button next to a word record
- **THEN** system copies the word to the clipboard
- **AND** shows a success message

#### Scenario: Copy format
- **WHEN** user copies a slow word record
- **THEN** clipboard contains "word (domain) - count times - avg_delay ms"

#### Scenario: Copy error word record
- **WHEN** user copies an error word record
- **THEN** clipboard contains "word (domain) - count times"

### Requirement: Follow Apple design system

The system SHALL follow the Apple design system defined in DESIGN.md for the statistics UI.

#### Scenario: Use Apple colors
- **WHEN** rendering the statistics UI
- **THEN** system uses canvas-parchment (#f5f5f7) for page background
- **AND** uses canvas (#ffffff) for cards
- **AND** uses Action Blue (#0066cc) for buttons and links

#### Scenario: Use Apple typography
- **WHEN** rendering text in the statistics page
- **THEN** system uses SF Pro Display for the page title (40px, weight 600)
- **AND** uses SF Pro Text for body text and labels (17px)

#### Scenario: Use Apple card style
- **WHEN** rendering word record cards
- **THEN** system uses lg rounded corners (18px)
- **AND** uses appropriate padding (24px)
- **AND** uses soft shadow for elevation

#### Scenario: Use Apple spacing
- **WHEN** laying out the statistics page
- **THEN** system uses appropriate spacing tokens (xs: 8px, sm: 12px, md: 17px, lg: 24px)

### Requirement: Provide responsive layout

The system SHALL provide a responsive layout that works well on different screen sizes.

#### Scenario: Desktop layout
- **WHEN** statistics page is viewed on a desktop screen (width >= 1024px)
- **THEN** system uses a single-column layout with centered content (max-width 980px)

#### Scenario: Tablet layout
- **WHEN** statistics page is viewed on a tablet screen (768px <= width < 1024px)
- **THEN** system uses a single-column layout with slightly reduced padding

#### Scenario: Mobile layout
- **WHEN** statistics page is viewed on a mobile screen (width < 768px)
- **THEN** system uses a single-column layout with minimal padding
- **AND** adjusts font sizes for readability

### Requirement: Handle large datasets efficiently

The system SHALL efficiently handle and display large numbers of records.

#### Scenario: Paginate results
- **WHEN** the number of word records exceeds 50
- **THEN** system paginates the results with 50 records per page
- **AND** provides navigation controls

#### Scenario: Lazy load records
- **WHEN** user scrolls to the bottom of the page
- **THEN** system loads the next batch of records

#### Scenario: Show total count
- **WHEN** displaying statistics
- **THEN** system shows the total count of slow words and error words at the top
