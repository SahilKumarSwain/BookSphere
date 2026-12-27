
import { useState, useEffect } from "react";
import { BookOpen, RefreshCw } from "lucide-react";

const API_URL = "http://https://booksphere-backend-gz16.onrender.com/api/borrows/my-books";

function MyBooks() {
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMyBooks = async () => {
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
        throw new Error(data.message || "Unable to load your books.");
      }

      setBorrows(data.borrows || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyBooks();
  }, []);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="dashboard-content">
      <div className="books-page-header">
        <div>
          <h2>My Books</h2>
          <p>View your issued and returned books.</p>
        </div>

        <button className="add-book-btn" onClick={fetchMyBooks}>
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="books-summary">
        <div className="books-summary-icon">
          <BookOpen size={25} />
        </div>
        <div>
          <p>Total Borrowing Records</p>
          <h2>{loading ? "..." : borrows.length}</h2>
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={fetchMyBooks}>Retry</button>
        </div>
      )}

      <section className="recent-books">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>BOOK</th>
                <th>AUTHOR</th>
                <th>ISSUE DATE</th>
                <th>DUE DATE</th>
                <th>RETURN DATE</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6">Loading your books...</td>
                </tr>
              ) : borrows.length > 0 ? (
                borrows.map((borrow) => (
                  <tr key={borrow._id}>
                    <td className="book-title">
                      {borrow.book?.title || "Book unavailable"}
                    </td>

                    <td>
                      {(borrow.book?.authors || []).join(", ") || "N/A"}
                    </td>

                    <td>{formatDate(borrow.issueDate)}</td>
                    <td>{formatDate(borrow.dueDate)}</td>
                    <td>{formatDate(borrow.returnDate)}</td>

                    <td>
                      <span
                        className={
                          borrow.status === "issued"
                            ? "status-badge issued"
                            : "status-badge available"
                        }
                      >
                        {borrow.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">
                    You have no borrowing records yet.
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

export default MyBooks;
