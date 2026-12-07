import { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";

import "./style.css";
import "./App.css";
import ShowtimeSelection from "./components/ShowtimeSelection.jsx";
import { Routes, Route, useNavigate } from "react-router-dom";
import SeatSelection from "./components/SeatSelection.jsx";
import Checkout from "./components/Checkout.jsx";
import RegisterModal from "./components/RegisterModal.jsx";
import MyTickets from "./components/MyTickets.jsx";
import MovieReviews, { Stars } from "./components/MovieReviews.jsx";

function App() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [role, setRole] = useState("customer");

  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  const navigate = useNavigate();
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);

  const [movies, setMovies] = useState([]);
  const [selectedFormat, setSelectedFormat] = useState("Standard");

  const [foods, setFoods] = useState([]);
  const [snackCart, setSnackCart] = useState([]);

  const [reviewMovie, setReviewMovie] = useState(null);
  const [reviewStats, setReviewStats] = useState({});

  // Average score and review count for every movie, for the movie cards.
  async function fetchReviewStats() {
    const { data, error } = await supabase
      .from("reviews")
      .select("movie_id, score");

    if (error) {
      console.error(error.message);
      return;
    }

    const stats = {};
    (data ?? []).forEach(({ movie_id, score }) => {
      stats[movie_id] ??= { total: 0, count: 0 };
      stats[movie_id].total += score;
      stats[movie_id].count += 1;
    });
    setReviewStats(stats);
  }

  useEffect(() => {
    fetchReviewStats();
  }, []);

  useEffect(() => {
    async function fetchMovies() {
      const { data, error } = await supabase.from("movie").select("*");

      if (error) {
        console.error("Error:", error.message);
      } else {
        setMovies(data);
      }
    }

    fetchMovies();
  }, []);

  useEffect(() => {
    async function fetchFoods() {
      const { data, error } = await supabase.from("F&B").select("*");

      if (error) {
        console.error(error.message);
      } else {
        setFoods(data);
      }
    }

    fetchFoods();
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setAuthChecked(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    setRole("customer");

    if (!user) return;

    async function getRole() {
      const { data, error } = await supabase
        .from("cinema_profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (!error && data) {
        setRole(data.role);
      }
    }

    getRole();
  }, [user?.id]);

  async function logIn() {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (!error) {
      setShowLogin(false);
    }

    setAuthMessage(error ? error.message : "Logged in successfully!");
  }

  async function logOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setAuthMessage(error.message);
    } else {
      setAuthMessage("Logged out.");
    }
  }

  async function editMovie(movie) {
    const name = prompt("New movie name:", movie.name);

    if (name === null || !name.trim()) return;

    const { error } = await supabase
      .from("movie")
      .update({ name: name.trim() })
      .eq("movieid", movie.movieid);

    if (error) {
      alert(error.message);
      return;
    }

    setMovies(
      movies.map((m) =>
        m.movieid === movie.movieid ? { ...m, name: name.trim() } : m,
      ),
    );
  }

  async function editFood(item) {
    const input = prompt("New price:", item.price);

    if (input === null || input.trim() === "") return;

    const price = Number(input);

    if (!Number.isFinite(price) || price < 0) {
      alert("Enter a valid price.");
      return;
    }

    const { error } = await supabase
      .from("F&B")
      .update({ price })
      .eq("id", item.id);

    if (error) {
      alert(error.message);
      return;
    }

    setFoods(foods.map((f) => (f.id === item.id ? { ...f, price } : f)));
  }

  async function toggleStock(item) {
    const { error } = await supabase
      .from("F&B")
      .update({ in_stock: !item.in_stock })
      .eq("id", item.id);

    if (error) {
      alert(error.message);
      return;
    }

    setFoods(
      foods.map((f) =>
        f.id === item.id ? { ...f, in_stock: !item.in_stock } : f,
      ),
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          <div>
            <header className="navbar">
              <h1>Star Team Movies</h1>

              <a href="#movies">See a Movie</a>

              {role === "employee" && (
                <a href="#employee">Employee Dashboard</a>
              )}

              <div className="account-area">
                {user ? (
                  <>
                    <span>{user.email}</span>
                    <button onClick={() => navigate("/my-tickets")}>
                      My Tickets
                    </button>
                    <button onClick={logOut}>Log Out</button>
                  </>
                ) : (
                  <button onClick={() => setShowLogin(!showLogin)}>
                    Log In
                  </button>
                )}

                {showLogin && !user && (
                  <div className="login-popup">
                    <h2>Welcome Back</h2>

                    <input
                      type="email"
                      placeholder="Email Address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />

                    <input
                      type="password"
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />

                    <button onClick={logIn}>Log In</button>

                    {authMessage && <p>{authMessage}</p>}

                    <div className="login-register-prompt">
                      New to Star Team Movies?{" "}
                      <button
                        type="button"
                        className="link-button"
                        onClick={() => {
                          setShowLogin(false);
                          setAuthMessage("");
                          setShowRegister(true);
                        }}
                      >
                        Create an account
                      </button>
                    </div>
                  </div>
                )}

                {showRegister && !user && (
                  <RegisterModal
                    onClose={() => setShowRegister(false)}
                    onSwitchToLogin={() => {
                      setShowRegister(false);
                      setShowLogin(true);
                    }}
                  />
                )}
              </div>
            </header>

            <main id="movies">
              <div className="movie-list">
                {movies.map((movie) => (
                  <div className="movie-card" key={movie.movieid}>
                    <img src={movie.poster} alt={movie.name} />
                    <h3>{movie.name}</h3>
                    <p>{movie.genre}</p>

                    <button
                      type="button"
                      className="card-rating"
                      onClick={() => setReviewMovie(movie)}
                    >
                      {reviewStats[movie.movieid] ? (
                        <>
                          <Stars
                            score={
                              reviewStats[movie.movieid].total /
                              reviewStats[movie.movieid].count
                            }
                          />
                          <span>
                            {(
                              reviewStats[movie.movieid].total /
                              reviewStats[movie.movieid].count
                            ).toFixed(1)}{" "}
                            ({reviewStats[movie.movieid].count})
                          </span>
                        </>
                      ) : (
                        <span>No reviews yet</span>
                      )}
                    </button>

                    <button onClick={() => setSelectedMovie(movie)}>
                      {selectedMovie?.id === movie.movieid
                        ? "Selected"
                        : "Get Tickets"}
                    </button>
                  </div>
                ))}
              </div>

              {selectedMovie && (
                <div className="selection">
                  <button
                    type="button"
                    className="close-button"
                    aria-label="Close"
                    onClick={() => setSelectedMovie(null)}
                  >
                    X
                  </button>

                  <h2>Select a Showtime</h2>

                  <div className="selection-content">
                    <img src={selectedMovie.poster} alt={selectedMovie.name} />

                    <div className="selection-details">
                      <h2>{selectedMovie.name}</h2>
                      <p>{selectedMovie.genre}</p>

                      <button
                        type="button"
                        className="panel-reviews-button"
                        onClick={() => setReviewMovie(selectedMovie)}
                      >
                        ★ Read & Write Reviews
                      </button>

                      <hr />

                      <div className="movie-format-section">
                        <label htmlFor="movie-format">Movie Format</label>

                        <div className="format-select-wrapper">
                          <select
                            id="movie-format"
                            className="movie-format-select"
                            value={selectedFormat}
                            onChange={(e) => setSelectedFormat(e.target.value)}
                          >
                            <option value="Standard">Standard 2D</option>
                            <option value="IMAX">IMAX</option>
                            <option value="3D">RealD 3D</option>
                            <option value="Dolby">Dolby Cinema</option>
                          </select>
                        </div>

                        <p className="format-description">
                          Choose your preferred viewing experience.
                        </p>
                      </div>

                      <h3>Available Times</h3>

                      <ShowtimeSelection
                        key={`${selectedMovie.movieid}-${selectedFormat}`}
                        movie={selectedMovie}
                        format={selectedFormat}
                        onSelectTime={(showtime) => {
                          if (!user) {
                            setAuthMessage(
                              "Please log in to select a showtime.",
                            );

                            setShowLogin(true);
                            return;
                          }
                          navigate("/seats", {
                            state: {
                              movie: selectedMovie,
                              time: showtime.time,
                              showtimeid: showtime.showtimeid,
                              format: showtime.theater?.format ?? selectedFormat,
                              theaterName: showtime.theater?.theatername,
                            },
                          });
                        }}
                      />
                      {selectedTime && (
                        <p>
                          You have selected {selectedTime} for{" "}
                          {selectedMovie.name}.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </main>

            {reviewMovie && (
              <MovieReviews
                movie={reviewMovie}
                user={user}
                role={role}
                onClose={() => setReviewMovie(null)}
                onLogin={() => {
                  setReviewMovie(null);
                  setAuthMessage("Log in to write a review.");
                  setShowLogin(true);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                onReviewsChanged={fetchReviewStats}
              />
            )}

            {role === "employee" && (
              <section className="feature-panel" id="employee">
                <h2>Employee Dashboard</h2>

                <h3>Edit Movies</h3>

                {movies.map((movie) => (
                  <div key={movie.movieid}>
                    <p>{movie.name}</p>

                    <button onClick={() => editMovie(movie)}>Edit Movie</button>
                  </div>
                ))}

                <h3>Edit Food & Drinks</h3>

                {foods.map((item) => (
                  <div key={item.id}>
                    <p>
                      {item["food/beverage"]} - ${Number(item.price).toFixed(2)}
                    </p>

                    <button onClick={() => editFood(item)}>Edit Price</button>

                    <button onClick={() => toggleStock(item)}>
                      {item.in_stock ? "Mark Out of Stock" : "Mark In Stock"}
                    </button>
                  </div>
                ))}
              </section>
            )}
          </div>
        }
      />

      <Route path="/seats" element={<SeatSelection />} />
      <Route path="/Checkout" element={<Checkout />} />
      <Route
        path="/my-tickets"
        element={<MyTickets user={user} authChecked={authChecked} />}
      />
    </Routes>
  );
}

export default App;
