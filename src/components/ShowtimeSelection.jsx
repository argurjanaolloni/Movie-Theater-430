import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";

function ShowtimeSelection({ movie, format = "Standard", onSelectTime }) {
  const [showtimes, setShowtimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    setShowtimes([]);
    setLoading(true);
    setErrorMessage("");
    async function getShowtimes() {
      const { data, error } = await supabase
        .from("showtime")
        .select("*, theater!inner(format, theatername)")
        .eq("movieid", movie.movieid)
        .eq("theater.format", format)
        .order("date")
        .order("time");

      if (!active) return;
      if (error) {
        console.log(error.message);
        setErrorMessage("Unable to load showtimes. Please try again.");
      } else {
        setShowtimes(data ?? []);
      }
      setLoading(false);
    }

    getShowtimes();
    return () => { active = false; };
  }, [movie.movieid, format]);

  if (loading) return <p>Loading showtimes...</p>;
  if (errorMessage) return <p role="alert">{errorMessage}</p>;
  if (!showtimes.length) return <p>No showtimes available for this format.</p>;

  return (
    <div className="showtime-selection">
      {showtimes.map((showtime) => (
        <button
          key={showtime.showtimeid}
          onClick={() => onSelectTime(showtime)}
        >
          {showtime.time}
        </button>
      ))}
    </div>
  );
}

export default ShowtimeSelection;
