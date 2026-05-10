## ADDED Requirements

### Requirement: Display settings page

The system SHALL display a settings page when the user opens settings.html.

#### Scenario: Open settings page
- **WHEN** user navigates to settings.html
- **THEN** system displays the settings page with all configurable options

#### Scenario: Load current settings
- **WHEN** settings page is opened
- **THEN** system loads and displays the current settings from storage

### Requirement: Configure slow word threshold

The system SHALL provide an input field for configuring the slow word threshold.

#### Scenario: Display threshold input
- **WHEN** settings page is opened
- **THEN** system displays an input field with the current threshold value

#### Scenario: Update threshold
- **WHEN** user changes the threshold value and clicks "Save" or the field loses focus
- **THEN** system validates and saves the new threshold value

#### Scenario: Show validation error
- **WHEN** user enters an invalid threshold value (not a positive integer between 100-10000)
- **THEN** system displays an error message below the input field

### Requirement: Manage exemption list

The system SHALL provide an interface for managing the exemption list.

#### Scenario: Display exempt words
- **WHEN** settings page is opened
- **THEN** system displays all exempt words as removable tags

#### Scenario: Add exempt word
- **WHEN** user enters a word in the input field and clicks "Add" button
- **THEN** system adds the word to the exemption list
- **AND** displays the new word as a tag

#### Scenario: Remove exempt word
- **WHEN** user clicks the "×" button on an exempt word tag
- **THEN** system removes the word from the exemption list
- **AND** removes the tag from the display

#### Scenario: Prevent duplicate words
- **WHEN** user tries to add a word that already exists in the exemption list
- **THEN** system shows a warning message and does not add the duplicate

### Requirement: Provide data management options

The system SHALL provide buttons for exporting and clearing data.

#### Scenario: Export data
- **WHEN** user clicks "Export Data" button
- **THEN** system generates a JSON file with all settings and statistics
- **AND** triggers a download of the file

#### Scenario: Clear data with confirmation
- **WHEN** user clicks "Clear Data" button
- **THEN** system shows a confirmation dialog
- **AND** if confirmed, clears all statistics data
- **AND** if cancelled, does nothing

#### Scenario: Reset settings with confirmation
- **WHEN** user clicks "Reset to Defaults" button
- **THEN** system shows a confirmation dialog
- **AND** if confirmed, resets all settings to defaults
- **AND** if cancelled, does nothing

### Requirement: Follow Apple design system

The system SHALL follow the Apple design system defined in DESIGN.md for the settings UI.

#### Scenario: Use Apple colors
- **WHEN** rendering the settings UI
- **THEN** system uses canvas-parchment (#f5f5f7) for page background
- **AND** uses canvas (#ffffff) for input fields and cards
- **AND** uses Action Blue (#0066cc) for buttons

#### Scenario: Use Apple typography
- **WHEN** rendering text in the settings page
- **THEN** system uses SF Pro Display for the page title (40px, weight 600)
- **AND** uses SF Pro Text for labels and body text (17px)

#### Scenario: Use Apple spacing
- **WHEN** laying out the settings page
- **THEN** system uses appropriate spacing tokens (xs: 8px, sm: 12px, md: 17px, lg: 24px)

#### Scenario: Use Apple button style
- **WHEN** rendering buttons in the settings page
- **THEN** system uses pill rounded corners (9999px) for primary buttons
- **AND** uses md rounded corners (11px) for utility buttons

### Requirement: Provide feedback for user actions

The system SHALL provide visual feedback for user actions.

#### Scenario: Show success message
- **WHEN** user successfully saves settings
- **THEN** system displays a success message that auto-dismisses after 3 seconds

#### Scenario: Show error message
- **WHEN** an operation fails (e.g., validation error)
- **THEN** system displays an error message that remains visible until user dismisses it

#### Scenario: Show loading state
- **WHEN** an operation is in progress (e.g., exporting data)
- **THEN** system shows a loading indicator
- **AND** disables interactive elements until the operation completes
