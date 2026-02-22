## Project Overview

This project is a responsive, real-time patient input and staff monitoring system built as part of a technical assessment.

It consists of two main interfaces:

Patient Form – A responsive form where patients can enter their information.

Staff View – A real-time monitoring dashboard that allows staff members to view submitted patient data instantly.

Both interfaces synchronize in real time, ensuring that patient input is immediately reflected in the staff view without requiring manual refresh.

The application is deployed on a frontend cloud platform.

## Tech Stack

- Next.js
- React
- Tailwind CSS
- Shadcn
- Firebase Realtime Database (for real-time synchronization)

## Real-Time Synchronization

Real-time updates are implemented using Firebase Realtime Database.
When a patient submits or updates data, changes are immediately reflected in the staff interface.

No manual refresh is required.

## Setup Instructions

1. Install dependencies

- npm install

  2.Run the development server

- npm run dev

  3.Open the http://localhost:3000

## Application Routes

- `/` – Patient Form
- `/login` – Staff Login
- `/monitor` – Staff View (Protected Route)

## Login Credentials (Staff View)

Authentication is mocked for this assessment. Only these credentials are accepted.

Email: agnos-test@demo.com
Password: r?$V17n>p5r}
