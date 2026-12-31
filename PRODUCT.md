# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite (user's choice over plain HTML/CSS/JS or delegated). Build output is copied into the existing Spring Boot static resources directory (`Source_Code/cinema-booking-api/src/main/resources/static`) so the app still ships as one deployable Spring Boot artifact — no separate frontend server.

## Users

Three roles, same app, role-gated UI:

- **CUSTOMER** — moviegoer browsing now-showing movies, picking a showtime, choosing seats on a seat map, booking/paying, and viewing their own tickets.
- **STAFF** — cinema counter employee selling tickets in person ("Quầy vé") and checking in ticket holders at the door ("Check-in vé").
- **ADMIN** — back-office manager administering movies, showtimes, rooms/seat layouts, and staff accounts.

## Product Purpose

A cinema seat-booking system: browse movies/showtimes, reserve a specific seat on a visual seat map (with seat-hold/conflict handling for concurrent bookers), and manage the resulting tickets from both the customer side and the cinema's operational side (counter sales, check-in, admin CRUD). Originally built as a university course project (Chuyên đề Java, Đề Tài 6) but is now being actively developed further as a real-use system, not just a demo — success means staff/admin can actually run a cinema's booking operations with it and customers can self-serve a booking end to end.

## Positioning

Single codebase/app that serves all three operating perspectives of a small cinema (self-service booking, in-person counter sales, door check-in, back-office admin) against one shared seat/showtime data model, rather than separate customer site + separate admin tool.

## Operating Context

- Seat selection is a visual seat-map grid per showtime/room; concurrent customers can contend for the same seat (hold/conflict handling exists in the API).
- Counter flow is a two-step staff flow (pick showtime → pick seats/customer) for walk-in sales.
- Check-in flow is a staff lookup/verify flow at the door.
- Admin manages movies, genres, showtimes, rooms (seat layout), and staff accounts.
- Backend is a Spring Boot REST API (Java) with Swagger/Postman-documented endpoints; current controllers: Auth, Movie, Genre, Room, Showtime, Booking, Ticket, Customer, Staff.
- App language/copy is currently Vietnamese.

## Capabilities and Constraints

- **Must keep:** existing backend API contract (endpoints, request/response shapes) — this rebuild is frontend-only; backend is not being modified.
- **Open/undecided:** UI/app language (Vietnamese vs. bilingual) was not pinned — keep Vietnamese copy by default since all existing content and users are Vietnamese, revisit only if the user raises it.
- Role-based route/nav gating (CUSTOMER / STAFF / ADMIN) must be preserved as a concept; concrete implementation is a frontend rebuild decision.

## Brand Commitments

No binding brand commitments. The user explicitly wants to move away from the current name/identity ("CinemaBooking 🎬", generic emoji favicon) to something more professional — new name, mark, and visual identity are open decisions for the design phase (new-work), not fixed here.

## Evidence on Hand

No real movie/showtime content, logos, or photography on hand beyond what's seeded in `Database/them_300_phim.sql` (bulk seed movie data) — treat any movie poster imagery as a placeholder/asset gap unless the user supplies real assets.

## Product Principles

1. One app, three roles: never fork the codebase per role — gate nav/routes/actions instead.
2. Frontend-only rebuild: never change API request/response shapes while redesigning.
3. Seat-map booking is the core moment or truth for CUSTOMER — it deserves the most design care.
4. Staff/admin screens are operational tools (speed, scanability) first, not marketing surfaces.
5. Ship as part of the Spring Boot static bundle — no added runtime server/infra.

## Accessibility & Inclusion

No product-specific requirement established yet.
