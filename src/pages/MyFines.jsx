
import { useState, useEffect } from "react";
import { Wallet, RefreshCw } from "lucide-react";

const API_URL = "http://https://booksphere-backend-gz16.onrender.com/api/fines/my-fines";

function MyFines() {
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMyFines = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load your fines.");
      }

      setFines(data.fines || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyFines();
  }, []);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const totalFine = fines.reduce(
    (total, fine) => total + (fine.totalFine || 0),
    0
  );

  const totalPaid = fines.reduce(
    (total, fine) => total + (fine.paidAmount || 0),
    0
  );

  const totalBalance = fines.reduce(
    (total, fine) => total + (fine.balance || 0),
    0
  );

  return (
    <div className="dashboard-content">
      <div className="books-page-header">
        <div>
          <h2>My Fines</h2>
          <p>View your library fines and outstanding balances.</p>
        </div>

        <button className="add-book-btn" onClick={fetchMyFines}>
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <p>Total Fine</p>
          <h2>₹{totalFine}</h2>
        </div>

        <div className="stat-card">
          <p>Amount Paid</p>
          <h2>₹{totalPaid}</h2>
        </div>

        <div className="stat-card">
          <p>Outstanding Balance</p>
          <h2>₹{totalBalance}</h2>
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={fetchMyFines}>Retry</button>
        </div>
      )}

      <section className="recent-books">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>BOOK</th>
                <th>OVERDUE DAYS</th>
                <th>TOTAL FINE</th>
                <th>PAID</th>
                <th>BALANCE</th>
                <th>STATUS</th>
                <th>RETURN DATE</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7">Loading your fines...</td>
                </tr>
              ) : fines.length > 0 ? (
                fines.map((fine) => (
                  <tr key={fine._id}>
                    <td>{fine.book?.title || "Book unavailable"}</td>
                    <td>{fine.overdueDays}</td>
                    <td>₹{fine.totalFine}</td>
                    <td>₹{fine.paidAmount}</td>
                    <td>₹{fine.balance}</td>
                    <td>
                      <span
                        className={
                          fine.status === "paid"
                            ? "status-badge available"
                            : "status-badge issued"
                        }
                      >
                        {fine.status.replace("_", " ")}
                      </span>
                    </td>
                    <td>{formatDate(fine.borrow?.returnDate)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">
                    You currently have no fine records.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default MyFines;

