import { useEffect, useState } from "react";

export default function SavedBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBookings() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch("/api/bookings");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch bookings");
        }

        setBookings(data.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load bookings");
      } finally {
        setLoading(false);
      }
    }

    loadBookings();
  }, []);

  return (
    <section className="bookings" aria-labelledby="saved-bookings-title">
      <div className="bookings__panel">
        <h1 id="saved-bookings-title" className="bookings__title">
          Saved bookings from database
        </h1>
        <p className="bookings__lead">This page reads existing booking entries through the backend API.</p>

        {loading ? <p className="bookings__empty">Loading saved bookings...</p> : null}
        {error ? <p className="form-panel__status form-panel__status--error">{error}</p> : null}

        {!loading && !error ? (
          <div className="bookings__table-wrap">
            <table className="bookings__table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full name</th>
                  <th>Email</th>
                  <th>Date</th>
                  <th>Attendees</th>
                  <th>Created at</th>
                </tr>
              </thead>
              <tbody>
                {bookings.length === 0 ? (
                  <tr>
                    <td className="bookings__empty" colSpan={6}>
                      No saved bookings yet.
                    </td>
                  </tr>
                ) : (
                  bookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>{booking.id}</td>
                      <td className="bookings__resource">{booking.full_name}</td>
                      <td>{booking.email}</td>
                      <td>{booking.booking_date}</td>
                      <td>{booking.attendees}</td>
                      <td>{new Date(booking.created_at).toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </section>
  );
}
