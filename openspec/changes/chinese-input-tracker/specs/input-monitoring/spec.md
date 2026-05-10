## ADDED Requirements

### Requirement: Monitor keyboard events in text input fields

The system SHALL monitor keyboard events (keydown, keyup) in all text input fields (input[type="text"], input[type="search"], textarea, and contenteditable elements) on all web pages, excluding password fields.

#### Scenario: Detect letter key press
- **WHEN** user presses a letter key in a text input field
- **THEN** system records the timestamp and target element

#### Scenario: Ignore password field
- **WHEN** user types in a password field (input[type="password"])
- **THEN** system does not monitor or record any events

#### Scenario: Detect Backspace key
- **WHEN** user presses Backspace or Delete key in a text input field
- **THEN** system records the timestamp and marks the deletion state

### Requirement: Monitor text input events

The system SHALL monitor input events in text input fields to detect when text is committed to the field.

#### Scenario: Detect text input
- **WHEN** text is committed to a text input field
- **THEN** system records the timestamp and extracts the added Chinese text

#### Scenario: Extract Chinese text
- **WHEN** text is committed to a text input field
- **THEN** system extracts only Chinese characters (Unicode range: \u4e00-\u9fa5) from the added text

### Requirement: Detect slow words

The system SHALL detect slow words based on the time delay between key press and text commit.

#### Scenario: Identify slow word
- **WHEN** user presses a letter key at time T0 and text is committed at time T1
- **AND** T1 - T0 exceeds the configured threshold (default 500ms)
- **THEN** system identifies the committed Chinese text as a slow word

#### Scenario: Record slow word
- **WHEN** a slow word is identified
- **THEN** system records the word, domain, timestamp, and actual delay time

#### Scenario: Exempt configured words
- **WHEN** a slow word matches a word in the exemption list
- **THEN** system does not record it as a slow word

### Requirement: Detect error words from post-commit deletion

The system SHALL detect error words when user deletes committed text and commits new text.

#### Scenario: Detect deletion after commit
- **WHEN** user commits text "ABC"
- **AND** user presses Backspace/Delete to delete part of the text
- **AND** user commits new text "D"
- **THEN** system identifies "D" as an error word

#### Scenario: Record error word
- **WHEN** an error word is identified
- **THEN** system records the word, domain, timestamp, and type "post_delete"

#### Scenario: Exempt configured words
- **WHEN** an error word matches a word in the exemption list
- **THEN** system does not record it as an error word

### Requirement: Detect error words from candidate box deletion (heuristic)

The system SHALL attempt to detect error words when user deletes within the input method candidate box.

#### Scenario: Infer candidate box deletion
- **WHEN** user presses a sequence of letter keys
- **AND** user presses Backspace (text field content unchanged)
- **AND** text is committed within 500ms after Backspace
- **THEN** system infers this as candidate box deletion and identifies the committed text as an error word

#### Scenario: Record inferred error word
- **WHEN** an inferred error word is identified
- **THEN** system records the word, domain, timestamp, and type "candidate_delete"

#### Scenario: Exempt configured words
- **WHEN** an inferred error word matches a word in the exemption list
- **THEN** system does not record it as an error word

### Requirement: Send monitoring data to background script

The system SHALL send detected slow words and error words to the background script for storage.

#### Scenario: Send slow word data
- **WHEN** a slow word is detected
- **THEN** system sends a message to background script with word, domain, timestamp, and delay

#### Scenario: Send error word data
- **WHEN** an error word is detected
- **THEN** system sends a message to background script with word, domain, timestamp, and type

### Requirement: Optimize performance

The system SHALL minimize performance impact on web pages.

#### Scenario: Use event delegation
- **WHEN** monitoring events
- **THEN** system uses event delegation at document level instead of attaching listeners to each input field

#### Scenario: Debounce frequent events
- **WHEN** events are triggered frequently
- **THEN** system debounces the event handlers to reduce CPU usage

#### Scenario: Limit complex calculations
- **WHEN** processing events
- **THEN** system only performs complex calculations when Chinese text is detected
