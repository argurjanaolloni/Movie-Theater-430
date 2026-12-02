# Star Team Movies — Movie-Theater-430

This is our movie theater booking website for CSC 430. The idea was to make a site where someone can find a movie, choose a showtime, pick their seats, add snacks, and review their booking all in one place.

## Website

[Open Star Team Movies](https://splendorous-gaufre-77e1d1.netlify.app)

## What we have so far

- A movie catalog with posters and genres pulled from Supabase. We currently have 18 movies, including older favorites and newer releases.
- Account registration, email verification, login, and logout.
- A showtime picker with Standard 2D, IMAX, Dolby Cinema, and RealD 3D options.
- Separate showtimes and seat availability for each theater and format. Booking a seat in one screening does not take that seat in a different screening.
- An interactive seat map showing available, selected, and taken seats.
- A booking summary that updates the ticket count and total as seats are selected.
- A food and drink menu with photos, prices, and quantity controls for popcorn, soda, combos, and Takis. Customers can add snacks or skip this step.
- A checkout page that shows the selected movie, time, format, theater, seats, and the combined ticket and snack total.
- Booking confirmation that updates seat availability in the database and handles seats that are already taken.
- An employee dashboard for editing movie names and food prices. We also have a stock control that still needs testing.

## How booking works

1. Browse the movies and click **Get Tickets**.
2. Sign in or create an account if you do not have one.
3. Pick a movie format and showtime.
4. Choose your seats and continue to checkout.
5. Add any food or drinks you want, or skip the menu.
6. Review the total and confirm the booking.

## Screenshots

These screenshots show how the site looked during an earlier stage of development. The current version has an updated red theme, more movies, separate formats, and the new food menu.

![Movie theater website screenshot 1](https://github.com/user-attachments/assets/6fb9a40c-aac3-4714-9643-a228adaf94ca)

![Movie theater website screenshot 2](https://github.com/user-attachments/assets/d7daada1-4a45-4941-afc7-11dd29e3c513)

![Movie theater website screenshot 3](https://github.com/user-attachments/assets/96a116fb-dafe-47e3-b0ca-5a8e6820f7f3)

![Movie theater website screenshot 4](https://github.com/user-attachments/assets/bb798fe9-5445-4ff8-85ba-8172293027a1)

## What we used

- React and JavaScript for the website and booking flow
- React Router to move between pages
- CSS for the cinema layout and styling
- Supabase for the database and account authentication
- Vite for running and building the project
- Netlify for hosting the website

## Running the project on your computer

You'll need [Node.js](https://nodejs.org) version 22 or newer and [Git](https://git-scm.com).

Fork the repository, then clone your copy and install the dependencies:

```bash
git clone https://github.com/<your-username>/Movie-Theater-430.git
cd Movie-Theater-430
npm install
npm run dev
```

Open the address printed in the terminal, usually `http://localhost:5173`. Press `Ctrl + C` to stop the local server.

Other useful commands:

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site locally and reloads when files change |
| `npm run build` | Builds the site into the `dist` folder for deployment |
| `npm run preview` | Previews the production build locally |

## Database

We use Supabase to store the movies, theaters, showtimes, tickets, snack menu, and customer or employee roles. Each showtime has its own tickets, so seat availability is separate for every screening.

The connection is set up in `src/supabaseClient.jsx`. When testing, account creation and confirmed seat bookings use the shared project database. The site is a class project and does not process real payments; snack selections are used to calculate the checkout total.
