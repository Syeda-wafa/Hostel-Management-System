# Hostel Management System

A React + Vite admin dashboard for managing hostel students and room allocations.
Built from a single reference module (`RoomAllocationModule.jsx`) that has been
split into a proper, reusable project structure with real routing and shared state.

## Getting started

```bash
npm install
npm run dev
```

The dev server runs at **http://localhost:3000** (configured in `vite.config.js`).

Other scripts:

```bash
npm run build     # production build to dist/
npm run preview   # preview the production build, also on port 3000
npm run lint      # oxlint
```

## Project structure

```
src/
  main.jsx                     App entry point
  App.jsx                      Router setup — one route per sidebar item
  index.css                    Tailwind entry

  layouts/
    MainLayout.jsx              Sidebar + <Outlet /> shell used by every route

  components/                   Shared, presentational, no business logic
    Sidebar.jsx                  Nav links (NavLink) — this is what "links" the pages together
    Topbar.jsx                   Page header + optional admin/student role switch
    Modal.jsx
    StatCard.jsx
    StatusPill.jsx
    ComingSoonPage.jsx           Placeholder for not-yet-built modules

  context/
    HostelDataContext.jsx        Single source of truth for students + rooms,
                                  shared across Dashboard, Students and Rooms so an
                                  allocation made in one place is reflected everywhere.

  features/roomAllocation/       Everything specific to the Room Allocation module
    data.js                       Seed data + buildInitialState()
    useRoomAllocationActions.js   assignRoom / rejectRequest / addStudent / requestAllocation
    AdminView.jsx                 Room grid, requests table, students table (admin side)
    StudentView.jsx               Email lookup + self-service request flow (student side)
    AssignModal.jsx
    RoomTile.jsx

  pages/                         One file per sidebar route
    Dashboard.jsx                 Live stats + links into Rooms/Students
    Students.jsx                  Full directory, reads/writes the shared context
    Rooms.jsx                     Renders AdminView / StudentView from the feature folder
    Fees.jsx, Attendance.jsx, Visitors.jsx, Complaints.jsx,
    NoticeBoard.jsx, Reports.jsx, Settings.jsx   Scaffolded via ComingSoonPage,
                                                  ready to build out the same way Rooms was.
```

## How the modules are linked

- **Routing**: `App.jsx` defines one route per sidebar entry, all nested under
  `MainLayout`. `Sidebar.jsx` uses `<NavLink>` so the active page is highlighted
  and every click is a real navigation, not a tab toggle.
- **Shared state**: `HostelDataProvider` wraps the whole app once in `App.jsx`.
  Dashboard, Students, and Rooms all read from and write to the same
  `{ students, rooms }` state via `useHostelData()` / `useRoomAllocationActions()`,
  so allocating a room on the Students page instantly shows up on the Dashboard
  and the Rooms grid.
