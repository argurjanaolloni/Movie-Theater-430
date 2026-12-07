import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";

// "13:30:00" -> "1:30 PM". Leaves anything it doesn't recognise unchanged.
function formatTime(value) {
  const match = /^(\d{1,2}):(\d{2})/.exec(value ?? "");
  if (!match) return value ?? "";
  const hours = Number(match[1]);
  const suffix = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${match[2]} ${suffix}`;
}

// "2026-11-05" -> "Thu, Nov 5, 2026"
function formatDate(value) {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function money(value) {
  return `$${Number(value ?? 0).toFixed(2)}`;
}

function MyTickets({ user, authChecked }) {
  const [bookings, setBookings] = useState([]);
  const [dates, setDates] = useState({});
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!user) {
      setBookings([]);
      setLoading(false);
      return;
    }

    async function getBookings() {
      setLoading(true);
      setErrorMessage("");

      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        setErrorMessage(error.message);
        setLoading(false);
        return;
      }

      setBookings(data ?? []);

      // Look up the date of each showtime.
      const ids = [...new Set((data ?? []).map((b) => b.showtimeid).filter(Boolean))];
      if (ids.length > 0) {
        const { data: showtimes } = await supabase
          .from("showtime")
          .select("showtimeid, date")
          .in("showtimeid", ids);

        const byId = {};
        (showtimes ?? []).forEach((s) => {
          byId[s.showtimeid] = s.date;
        });
        setDates(byId);
      }

      setLoading(false);
    }

    getBookings();
  }, [user?.id]);

  const today = new Date().toISOString().slice(0, 10);

  let content;

  if (!authChecked || (user && loading)) {
    content = <p className="tickets-status">Loading your tickets...</p>;
  } else if (!user) {
    content = (
      <div className="tickets-empty">
        <h2>Please log in</h2>
        <p>Log in to see the movies you've booked.</p>
        <Link className="checkout-button" to="/">
          Back to Movies
        </Link>
      </div>
    );
  } else if (errorMessage) {
    content = <p className="checkout-error">{errorMessage}</p>;
  } else if (bookings.length === 0) {
    content = (
      <div className="tickets-empty">
        <h2>No tickets yet</h2>
        <p>Once you book a movie, it will show up here.</p>
        <Link className="checkout-button" to="/">
          Find a Movie
        </Link>
      </div>
    );
  } else {
    content = (
      <div className="ticket-list">
        {bookings.map((booking) => {
          const showDate = dates[booking.showtimeid];
          const isPast = showDate && showDate < today;

          return (
            <article className="ticket-card" key={booking.id}>
              {booking.poster && (
                <img src={booking.poster} alt={booking.movie_name} />
              )}

              <div className="ticket-info">
                <div className="ticket-heading">
                  <h2>{booking.movie_name}</h2>
                  {showDate && (
                    <span className={isPast ? "ticket-badge past" : "ticket-badge"}>
                      {isPast ? "Past" : "Upcoming"}
                    </span>
                  )}
                </div>

                <dl>
                  {showDate && (
                    <div>
                      <dt>Date</dt>
                      <dd>{formatDate(showDate)}</dd>
                    </div>
                  )}
                  <div>
                    <dt>Showtime</dt>
                    <dd>{formatTime(booking.show_time)}</dd>
                  </div>
                  <div>
                    <dt>Format</dt>
                    <dd>{booking.format}</dd>
                  </div>
                  {booking.theater_name && (
                    <div>
                      <dt>Theater</dt>
                      <dd>{booking.theater_name}</dd>
                    </div>
                  )}
                  <div>
                    <dt>Seats</dt>
                    <dd>{booking.seats.join(", ")}</dd>
                  </div>
                  {booking.food_items.length > 0 && (
                    <div>
                      <dt>Food & Drinks</dt>
                      <dd>
                        {booking.food_items
                          .map((f) => `${f.name} x ${f.quantity}`)
                          .join(", ")}
                      </dd>
                    </div>
                  )}
                  <div className="ticket-total">
                    <dt>Total Paid</dt>
                    <dd>{money(booking.total)}</dd>
                  </div>
                </dl>

                <p className="ticket-purchased">
                  Purchased {new Date(booking.created_at).toLocaleString()}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  return (
    <main className="my-tickets-page">
      <Link className="tickets-back" to="/">
        ← Back to Movies
      </Link>
      <p className="seat-eyebrow">STAR TEAM MOVIES</p>
      <h1>My Tickets</h1>
      {user && <p className="tickets-account">{user.email}</p>}
      {content}
    </main>
  );
}

export default MyTickets;
