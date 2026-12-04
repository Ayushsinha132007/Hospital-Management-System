# Hospital Management System

A modular hospital application project covering patient registration, doctor appointments, pharmacy inventory, and billing.

## Modules
- Patient management: registration, authentication, profiles, and medical records.
- Appointment management: doctor directory, availability, booking, cancellation, and status tracking.
- Doctor management: profiles, specialties, consultation fees, and schedules.
- Pharmacy management: medicine catalogue, inventory, dispensing, and low-stock alerts.
- Billing management: itemised invoices, tax and discount calculations, payment records, and receipts.
- Administration: role-based access, audit logs, and operational reports.

## Suggested architecture
1. Presentation layer for patient, doctor, pharmacist, and administrator interfaces.
2. API/application layer for validation, authorization, and workflow orchestration.
3. Domain layer for appointment, inventory, invoice, and payment rules.
4. Persistence layer for database models and repositories.
5. Quality layer for unit, integration, API, and end-to-end tests.

## Core entities
Patient, Doctor, Appointment, Medicine, Invoice, InvoiceLineItem, and Payment.

## Development milestones
- Phase 1 – Foundation & Patient Management: repository setup, patient registration, authentication, and profiles.
- Phase 2 – Appointments & Pharmacy: doctor schedules, appointment booking, medicine catalogue, and stock control.
- Phase 3 – Billing, Testing & Release: invoice calculations, payment records, integration tests, and documentation.

## Workflow
Use main as the integration branch. Create focused feature branches, commit small logical changes, link pull requests to issues, add tests, request review, and merge only after approval and required checks pass. Use closing keywords such as Closes #123 in a pull request description when the change resolves an issue.

## Labels
Use bug for defects, enhancement for improvements, and documentation for documentation. Recommended additional labels include feature, high-priority, backend, frontend, testing, and security.

## Security and privacy
Never commit credentials, API keys, or real patient data. Validate requests on the server, enforce least-privilege access to patient records, and avoid logging sensitive information.

## Contribution checklist
- [ ] Link work to an issue.
- [ ] Use a descriptive branch and commit message.
- [ ] Add or update automated tests.
- [ ] Verify validation and authorization.
- [ ] Update documentation when behaviour changes.
- [ ] Request review and resolve feedback before merging.

## Status
This repository is a project starter. Track implementation progress using actual issues, commits, pull requests, reviews, and test results. Choose and document the production framework and database before deployment.