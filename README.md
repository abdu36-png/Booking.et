# MERN Stack Project

This workspace is split into:

- `backend` for the Express and MongoDB server
- `frontend` for the Vite, React, and Tailwind CSS client

## Backend

1. Copy `backend/.env.example` to `backend/.env`
2. Install packages with `npm install`
3. Start the server with `npm run dev`
4. Auth routes are available at `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, and `/api/auth/me`
5. Listing CRUD routes are available at `/api/listings`
6. Booking routes are available at `/api/bookings` and include overlap checks plus server-side total pricing
7. Chapa payment routes are available at `/api/payments/chapa/initialize`, `/api/payments/chapa/webhook`, and `/api/payments/chapa/verify/:txRef`
8. Multi-role dashboard endpoints are available at `/api/dashboard`, `/api/dashboard/my-bookings`, `/api/dashboard/host/properties`, and `/api/dashboard/admin/users`
9. Listing image uploads are compressed with `sharp` and served from `/uploads/listings`

## Frontend

1. Install packages with `npm install`
2. Start the app with `npm run dev`
3. The dashboard route is protected by `AuthContext` and `ProtectedRoute`
4. Hosts can create listings from `/dashboard/create-listing`, and the gallery is fetched with TanStack Query + Axios
5. Listing detail pages include a date range picker and booking summary before confirming a reservation
6. Bookings now redirect through Chapa hosted checkout and return to `/payment/success` for backend verification
7. The dashboard uses a sidebar layout and renders role-specific views for users, hosts, and admins
8. Route-level lazy loading, native image lazy loading, and `react-i18next` language switching are enabled for low-bandwidth users
