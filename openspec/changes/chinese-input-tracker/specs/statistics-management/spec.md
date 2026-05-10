## ADDED Requirements

### Requirement: Store input statistics locally

The system SHALL store all slow words and error words in chrome.storage.local.

#### Scenario: Store slow word record
- **WHEN** a slow word is detected
- **THEN** system stores the record in the statistics.slowWords array

#### Scenario: Store error word record
- **WHEN** an error word is detected
- **THEN** system stores the record in the statistics.errorWords array

#### Scenario: Persist data across sessions
- **WHEN** browser is closed and reopened
- **THEN** all previously stored statistics remain available

### Requirement: Query statistics with filters

The system SHALL allow querying statistics with domain and minimum count filters.

#### Scenario: Filter by domain
- **WHEN** user queries statistics with a specific domain
- **THEN** system returns only records matching that domain

#### Scenario: Filter by minimum count
- **WHEN** user queries statistics with a minimum count threshold
- **THEN** system returns only words that appear at least that many times

#### Scenario: Combine filters
- **WHEN** user queries statistics with both domain and minimum count filters
- **THEN** system returns records matching both criteria

### Requirement: Aggregate statistics by word

The system SHALL aggregate statistics by word to show occurrence counts and average delays.

#### Scenario: Aggregate slow words
- **WHEN** querying slow word statistics
- **THEN** system groups records by word and domain
- **AND** calculates occurrence count and average delay for each group

#### Scenario: Aggregate error words
- **WHEN** querying error word statistics
- **THEN** system groups records by word and domain
- **AND** calculates occurrence count for each group

### Requirement: Export statistics data

The system SHALL allow users to export statistics data in JSON format.

#### Scenario: Export all data
- **WHEN** user clicks "Export Data" button
- **THEN** system generates a JSON file containing all settings and statistics
- **AND** triggers a download of the JSON file

#### Scenario: Export format
- **WHEN** data is exported
- **THEN** JSON file includes settings object and statistics object with all records

### Requirement: Clear statistics data

The system SHALL allow users to clear all statistics data.

#### Scenario: Clear all statistics
- **WHEN** user clicks "Clear Data" button
- **AND** user confirms the action
- **THEN** system removes all records from statistics.slowWords and statistics.errorWords
- **AND** settings remain unchanged

#### Scenario: Cancel clear operation
- **WHEN** user clicks "Clear Data" button
- **AND** user cancels the confirmation dialog
- **THEN** no data is removed

### Requirement: Limit storage size

The system SHALL limit the number of stored records to prevent exceeding chrome.storage.local limits.

#### Scenario: Enforce maximum record count
- **WHEN** the number of records exceeds 10000
- **THEN** system removes the oldest records to maintain the limit

#### Scenario: Monitor storage usage
- **WHEN** storage usage exceeds 80% of quota (4MB)
- **THEN** system notifies the user to export or clear data

### Requirement: Provide data access API

The system SHALL provide a message-based API for content scripts and UI pages to access statistics.

#### Scenario: Get statistics
- **WHEN** a message with type "getStatistics" is received
- **THEN** system returns the current statistics object

#### Scenario: Get filtered statistics
- **WHEN** a message with type "getFilteredStatistics" and filter parameters is received
- **THEN** system returns filtered and aggregated statistics

#### Scenario: Clear statistics
- **WHEN** a message with type "clearStatistics" is received
- **THEN** system clears all statistics records

#### Scenario: Export statistics
- **WHEN** a message with type "exportStatistics" is received
- **THEN** system returns the exportable data object
