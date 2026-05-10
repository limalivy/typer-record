## ADDED Requirements

### Requirement: Store user settings locally

The system SHALL store all user settings in chrome.storage.local.

#### Scenario: Store settings
- **WHEN** user changes a setting
- **THEN** system stores the updated setting in the settings object

#### Scenario: Load settings on startup
- **WHEN** extension starts
- **THEN** system loads settings from storage
- **AND** uses default values for any missing settings

#### Scenario: Persist settings across sessions
- **WHEN** browser is closed and reopened
- **THEN** all previously stored settings remain available

### Requirement: Configure slow word threshold

The system SHALL allow users to configure the threshold for slow word detection.

#### Scenario: Set threshold value
- **WHEN** user enters a threshold value in milliseconds
- **THEN** system updates settings.slowThreshold with the new value

#### Scenario: Validate threshold value
- **WHEN** user enters a threshold value
- **THEN** system validates that the value is a positive integer between 100 and 10000
- **AND** shows an error message if validation fails

#### Scenario: Default threshold
- **WHEN** no threshold is configured
- **THEN** system uses the default value of 500 milliseconds

### Requirement: Manage exemption list

The system SHALL allow users to add and remove words from the exemption list.

#### Scenario: Add exempt word
- **WHEN** user enters a word and clicks "Add" button
- **THEN** system adds the word to settings.exemptWords array
- **AND** prevents duplicate entries

#### Scenario: Remove exempt word
- **WHEN** user clicks the remove button next to an exempt word
- **THEN** system removes the word from settings.exemptWords array

#### Scenario: Validate exempt word
- **WHEN** user enters a word to add
- **THEN** system validates that the word contains Chinese characters
- **AND** shows an error message if validation fails

#### Scenario: Display exempt words
- **WHEN** settings page is opened
- **THEN** system displays all words in settings.exemptWords as removable tags

### Requirement: Configure enabled domains

The system SHALL allow users to configure which domains to monitor.

#### Scenario: Enable all domains
- **WHEN** user selects "All domains" option
- **THEN** system sets settings.enabledDomains to ["*"]

#### Scenario: Enable specific domains
- **WHEN** user enters specific domain names
- **THEN** system adds those domains to settings.enabledDomains array

#### Scenario: Disable specific domains
- **WHEN** user removes a domain from the enabled list
- **THEN** system removes that domain from settings.enabledDomains array

#### Scenario: Default domain setting
- **WHEN** no domains are configured
- **THEN** system uses the default value ["*"] to monitor all domains

### Requirement: Provide settings access API

The system SHALL provide a message-based API for content scripts and UI pages to access settings.

#### Scenario: Get settings
- **WHEN** a message with type "getSettings" is received
- **THEN** system returns the current settings object

#### Scenario: Update settings
- **WHEN** a message with type "updateSettings" with new settings is received
- **THEN** system updates the settings object in storage

#### Scenario: Check exemption
- **WHEN** a message with type "isExempt" with a word is received
- **THEN** system returns true if the word is in the exemption list, false otherwise

### Requirement: Reset settings to defaults

The system SHALL allow users to reset all settings to default values.

#### Scenario: Reset settings
- **WHEN** user clicks "Reset to Defaults" button
- **AND** user confirms the action
- **THEN** system restores all settings to their default values
- **AND** statistics data remains unchanged

#### Scenario: Cancel reset operation
- **WHEN** user clicks "Reset to Defaults" button
- **AND** user cancels the confirmation dialog
- **THEN** no settings are changed
