# Product

<!-- impeccable:product-schema 1 -->

## Platform

android

## Users

Cradlewell's home-visit nurses: newborn and mother care nurses who travel to families' homes. The app runs their workday. They open it quickly, often one-handed, outdoors or inside a family's home, between other tasks. English skills vary.

## Product Purpose

Cradlewell Nurse is the nurse's work app. It shows her visits (today, upcoming, a backup nurse's covered visits), lets her check in and check out of a visit with the PIN the family gives her, mark daily attendance, apply for leave and see its approval, and keep her profile and documents. Success: she always knows where she must be next, and starting, ending and recording her work takes seconds.

## Positioning

The nurse side of Cradlewell. Visits come from the Cradlewell dashboard (bookings, backups, date changes show within seconds), and a visit starts and ends only with the family's PIN, so check-in and check-out are proof of presence, not a self-report.

## Operating Context

- Visits: from the Cradlewell database through the nurse server (EXPO_PUBLIC_CRADLEWELL_URL). Check-in / check-out PIN opens 60 minutes before the shift starts / ends.
- Daily attendance: marked in the app between 8:00 and 10:00 AM India time; a working day not marked by 10:00 is absent. Weekly off days and approved leave need no mark.
- Leave: personal, sick or emergency; from and to dates and a reason. The care team approves or rejects on the nurse server's /admin page; approved leave is added to the Cradlewell dashboard.
- Notifications: new visit, check-in and check-out reminders, leave decisions.
- Sign-in: mobile number and a text code on the nurse app's sign-in server; the account must be approved and match a Cradlewell nurse.
- SOS: an emergency call button is always on screen above the tab bar.

## Capabilities and Constraints

- Expo (React Native, expo-router, NativeWind), mostly used on Android phones; iOS is secondary.
- Tabs: Home, Schedule, Attendance, Leave, Profile.
- Icons are drawn as SVG (lucide-react-native) because Android's high-contrast text setting turns icon fonts black.
- Times are India time (IST).

## Brand Commitments

Name: Cradlewell Nurse. Logo and app icon in assets/images. The current violet / blue colours are not binding.

Look (chosen 2026-12-11): the category standard, Material Design 3 on Android, executed at the finish level of Google's own Material 3 apps (Calendar, Gmail, Fit). The user wants it to feel premium.

## Evidence on Hand

No testimonials, statistics or press. Do not invent any.

## Product Principles

1. Today first: what she must do now (attendance, the current visit, the next PIN) is always the first thing on screen.
2. Words do the work: short, plain English labels; icons and colour support the words, never replace them.
3. One-handed, on the move: big tap targets, the main action within thumb reach, readable outdoors.
4. Proof, not paperwork: every record (check-in, attendance, leave) shows what was recorded and when.

## Accessibility & Inclusion

Mixed English skills: simple words, no jargon, status always written as text as well as colour. Used outdoors: strong contrast and large text. Android's high-contrast text setting must not break icons.
