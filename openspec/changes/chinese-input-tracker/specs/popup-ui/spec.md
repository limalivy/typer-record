## ADDED Requirements

### Requirement: Display popup when extension icon is clicked

The system SHALL display a popup window when the user clicks the extension icon in the browser toolbar.

#### Scenario: Open popup
- **WHEN** user clicks the extension icon
- **THEN** system opens the popup.html page in a small window

#### Scenario: Close popup
- **WHEN** user clicks outside the popup window
- **THEN** popup window closes automatically

### Requirement: Display today's statistics overview

The system SHALL display an overview of today's slow words and error words counts in the popup.

#### Scenario: Show today's slow words count
- **WHEN** popup is opened
- **THEN** system displays the count of slow words recorded today

#### Scenario: Show today's error words count
- **WHEN** popup is opened
- **THEN** system displays the count of error words recorded today

#### Scenario: Calculate today's statistics
- **WHEN** calculating today's statistics
- **THEN** system filters records by timestamp to include only records from the current day (00:00:00 to 23:59:59)

### Requirement: Provide navigation to settings and statistics pages

The system SHALL provide buttons to open the settings and statistics pages.

#### Scenario: Open settings page
- **WHEN** user clicks the "Settings" button in the popup
- **THEN** system opens the settings.html page in a new tab

#### Scenario: Open statistics page
- **WHEN** user clicks the "Statistics" button in the popup
- **THEN** system opens the statistics.html page in a new tab

### Requirement: Follow Apple design system

The system SHALL follow the Apple design system defined in DESIGN.md for the popup UI.

#### Scenario: Use Apple colors
- **WHEN** rendering the popup UI
- **THEN** system uses Action Blue (#0066cc) for buttons
- **AND** uses canvas (#ffffff) for background
- **AND** uses ink (#1d1d1f) for text

#### Scenario: Use Apple typography
- **WHEN** rendering text in the popup
- **THEN** system uses SF Pro Display for the title (21px, weight 600)
- **AND** uses SF Pro Text for body text (17px, weight 400)

#### Scenario: Use Apple button style
- **WHEN** rendering buttons in the popup
- **THEN** system uses pill rounded corners (9999px)
- **AND** uses appropriate padding (11px vertical, 22px horizontal)

### Requirement: Handle empty statistics gracefully

The system SHALL display appropriate messages when no statistics are available.

#### Scenario: No statistics for today
- **WHEN** popup is opened and no slow words or error words are recorded today
- **THEN** system displays "0 次" for both counts

#### Scenario: No statistics at all
- **WHEN** popup is opened and no statistics have ever been recorded
- **THEN** system displays "0 次" for both counts
