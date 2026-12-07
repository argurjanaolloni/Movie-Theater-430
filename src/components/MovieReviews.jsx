import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";

function Stars({ score, size = "small" }) {
  return (
    <span className={`stars ${size}`} aria-label={`${score} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= Math.round(score) ? "star filled" : "star"}>
          ★
        </span>
      ))}
    </span>
  );
}

function MovieReviews({ movie, user, role, onClose, onLogin, onReviewsChanged }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const [score, setScore] = useState(0);
  const [hoverScore, setHoverScore] = useState(0);
  const [body, setBody] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formMessage, setFormMessage] = useState("");

  const myReview = user ? reviews.find((r) => r.user_id === user.id) : null;

  async function loadReviews() {
    setLoading(true);
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("movie_id", movie.movieid)
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMessage(error.message);
    } else {
      setReviews(data ?? []);
      setErrorMessage("");
    }
    setLoading(false);
  }

  useEffect(() => {
    loadReviews();
  }, [movie.movieid]);

  // Close on Escape key
  useEffect(() => {
    function handleKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  function startEditing() {
    setScore(myReview?.score ?? 0);
    setBody(myReview?.body ?? "");
    setFormMessage("");
    setEditing(true);
  }

  async function saveReview(e) {
    e.preventDefault();

    if (score < 1) {
      setFormMessage("Pick a score from 1 to 5 stars.");
      return;
    }

    setSaving(true);
    setFormMessage("");

    const { error } = myReview
      ? await supabase
          .from("reviews")
          .update({ score, body: body.trim() })
          .eq("id", myReview.id)
      : await supabase
          .from("reviews")
          .insert({ movie_id: movie.movieid, score, body: body.trim() });

    setSaving(false);

    if (error) {
      setFormMessage(error.message);
      return;
    }

    setEditing(false);
    await loadReviews();
    onReviewsChanged();
  }

  async function deleteReview(review) {
    const isMine = review.user_id === user?.id;
    const question = isMine
      ? "Delete your review?"
      : `Remove ${review.reviewer_name}'s review?`;
    if (!window.confirm(question)) return;

    const { error } = await supabase.from("reviews").delete().eq("id", review.id);

    if (error) {
      alert(error.message);
      return;
    }

    if (isMine) setEditing(false);
    await loadReviews();
    onReviewsChanged();
  }

  const average =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.score, 0) / reviews.length
      : 0;

  const verifiedCount = reviews.filter((r) => r.verified).length;

  const sorted = [...reviews].sort((a, b) => {
    if (sortBy === "highest") return b.score - a.score;
    if (sortBy === "lowest") return a.score - b.score;
    if (sortBy === "verified") return Number(b.verified) - Number(a.verified);
    return new Date(b.created_at) - new Date(a.created_at);
  });

  function renderForm() {
    if (!user) {
      return (
        <div className="review-login-prompt">
          <p>Log in to share what you thought of {movie.name}.</p>
          <button type="button" className="review-primary" onClick={onLogin}>
            Log In to Review
          </button>
        </div>
      );
    }

    if (myReview && !editing) {
      return (
        <div className="review-login-prompt">
          <p>You reviewed this movie.</p>
          <button type="button" className="review-primary" onClick={startEditing}>
            Edit Your Review
          </button>
        </div>
      );
    }

    if (!editing) {
      return (
        <div className="review-login-prompt">
          <p>Seen {movie.name}? Tell everyone what you thought.</p>
          <button type="button" className="review-primary" onClick={startEditing}>
            Write a Review
          </button>
        </div>
      );
    }

    return (
      <form className="review-form" onSubmit={saveReview}>
        <label>Your Score</label>
        <div
          className="star-picker"
          role="radiogroup"
          aria-label="Score"
          onMouseLeave={() => setHoverScore(0)}
        >
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={score === n}
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              className={n <= (hoverScore || score) ? "star filled" : "star"}
              onMouseEnter={() => setHoverScore(n)}
              onClick={() => setScore(n)}
            >
              ★
            </button>
          ))}
        </div>

        <label htmlFor="review-body">Your Review</label>
        <textarea
          id="review-body"
          rows={4}
          maxLength={2000}
          placeholder="What did you like or dislike? (optional)"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />

        {formMessage && <p className="review-error">{formMessage}</p>}

        <div className="review-form-actions">
          <button type="submit" className="review-primary" disabled={saving}>
            {saving ? "Saving..." : myReview ? "Update Review" : "Post Review"}
          </button>
          <button
            type="button"
            className="review-secondary"
            onClick={() => setEditing(false)}
          >
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="register-overlay" onClick={onClose}>
      <div
        className="reviews-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reviews-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="register-close"
          aria-label="Close"
          onClick={onClose}
        >
          X
        </button>

        <p className="seat-eyebrow">REVIEWS</p>
        <h2 id="reviews-title">{movie.name}</h2>

        <div className="reviews-summary">
          {reviews.length > 0 ? (
            <>
              <span className="reviews-average">{average.toFixed(1)}</span>
              <div>
                <Stars score={average} size="large" />
                <p>
                  {reviews.length} review{reviews.length !== 1 && "s"}
                  {verifiedCount > 0 && ` · ${verifiedCount} from verified ticket holders`}
                </p>
              </div>
            </>
          ) : (
            <p>No reviews yet. Be the first!</p>
          )}
        </div>

        {renderForm()}

        {reviews.length > 1 && (
          <div className="reviews-sort">
            <label htmlFor="reviews-sort">Sort by</label>
            <select
              id="reviews-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Newest</option>
              <option value="highest">Highest Score</option>
              <option value="lowest">Lowest Score</option>
              <option value="verified">Verified First</option>
            </select>
          </div>
        )}

        {loading && <p className="reviews-status">Loading reviews...</p>}
        {errorMessage && <p className="review-error">{errorMessage}</p>}

        <ul className="review-list">
          {sorted.map((review) => {
            const isMine = review.user_id === user?.id;
            const canDelete = isMine || role === "employee";
            const edited =
              new Date(review.updated_at) - new Date(review.created_at) > 60000;

            return (
              <li className={isMine ? "review-item mine" : "review-item"} key={review.id}>
                <div className="review-meta">
                  <strong>{review.reviewer_name ?? "Moviegoer"}</strong>
                  {isMine && <span className="review-you">You</span>}
                  {review.verified && (
                    <span
                      className="verified-badge"
                      title="This reviewer bought a ticket to this movie"
                    >
                      ✓ Verified Ticket
                    </span>
                  )}
                </div>

                <div className="review-score-line">
                  <Stars score={review.score} />
                  <span className="review-date">
                    {new Date(review.created_at).toLocaleDateString()}
                    {edited && " (edited)"}
                  </span>
                </div>

                {review.body && <p className="review-body">{review.body}</p>}

                {canDelete && (
                  <button
                    type="button"
                    className="link-button review-delete"
                    onClick={() => deleteReview(review)}
                  >
                    {isMine ? "Delete" : "Remove (employee)"}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export { Stars };
export default MovieReviews;
