# Changelog

All notable changes to StudioOps will be documented in this file.

## [Unreleased]

### Added
- Reply-all support when pushing drafts to Gmail - includes original To and CC recipients

### Fixed
- Fix date formatting in email prompt builder - wrap `receivedAt` values in `new Date()` before calling `toLocaleDateString()`

## [0.1.0] - 2025-12-17

### Added
- Initial release of StudioOps email management app
