
import { useEffect, useState } from "react";
import {
  BookOpen,
  BookCheck,
  Wallet,
  Library,
  RefreshCw,
  ArrowRight
} from "lucide-react";

const BASE_URL = "http://https://booksphere-backend-gz16.onrender.com/api";

function StudentDashboard({ user, onNavigate }) {
  const [books, setBooks] = useState([]);
  const [borrows, setBorrows] = useState([]);
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const headers = {
        Authorization: `Bearer ${localStorage.getItem("token")}`
      };

      const [booksRes, borrowsRes, finesRes] = await Promise.all([
        fetch(`${BASE_URL}/books`, { headers }),
        fetch(`${BASE_URL}/borrows/my-books`, { headers }),
        fetch(`${BASE_URL}/fines/my-fines`, { headers })
      ]);

      const responses = [booksRes, borrowsRes, finesRes];

      const data = await Promise.all(
        responses.map(async (response) => {
          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.message || "Unable to load dashboard.");
          }

          return result;
        })
      );

      const bookList = Array.isArray(data[0])
        ? data[0]
        : data[0].books || data[0].data || [];

      setBooks(bookList);
      setBorrows(data[1].borrows || []);
      setFines(data[2].fines || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const issuedBooks = borrows.filter(
    (borrow) => borrow.status === "issued"
  );

  const availableBooks = books.filter(
    (book) => book.status === "available"
  );

  const outstandingBalance = fines.reduce(
    (total, fine) => total + Number(fine.balance || 0),
    0
  );

  const recentBorrows = [...borrows]
    .sort(
      (a, b) =>
        new Date(b.issueDate || 0) - new Date(a.issueDate || 0)
    )
    .slice(0, 5);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const displayName = user?.name || "Student";

  return (
    <div className="dashboard-content">

      <div className="books-page-header">
        <div>
          <h2>Welcome, {displayName}!</h2>
          <p>Here is an overview of your library activity.</p>
        </div>

        <button className="add-book-btn" onClick={fetchData}>
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={fetchData}>Retry</button>
        </div>
      )}

      <div className="stats-grid">

        <div className="stat-card">
          <BookOpen size={25} />
          <p>Total Library Books</p>
          <h2>{loading ? "..." : books.length}</h2>
        </div>

        <div className="stat-card">
          <BookCheck size={25} />
          <p>Currently Borrowed</p>
          <h2>{loading ? "..." : issuedBooks.length}</h2>
        </div>

        <div className="stat-card">
          <Library size={25} />
          <p>Available Books</p>
          <h2>{loading ? "..." : availableBooks.length}</h2>
        </div>

        <div className="stat-card">
          <Wallet size={25} />
          <p>Outstanding Fine</p>
          <h2>
            {loading ? "..." : `₹${outstandingBalance}`}
          </h2>
        </div>

      </div>

      <section className="recent-books">

        <div className="section-header">
          <div>
            <h2>Recent Borrowing Activity</h2>
            <p>Track your recently borrowed books and due dates.</p>
          </div>

          <button
            className="view-all-btn"
            onClick={() => onNavigate("My Books")}
          >
            View All <ArrowRight size={17} />
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>BOOK TITLE</th>
                <th>ISSUE DATE</th>
                <th>DUE DATE</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4">Loading activity...</td>
                </tr>
              ) : recentBorrows.length > 0 ? (
                recentBorrows.map((borrow) => (
                  <tr key={borrow._id}>
                    <td className="book-title">
                      {borrow.book?.title || "Book unavailable"}
                    </td>

                    <td>{formatDate(borrow.issueDate)}</td>

                    <td>{formatDate(borrow.dueDate)}</td>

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
                  <td colSpan="4">
                    You have no borrowing activity yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </section>

      <div className="student-dashboard-actions">
        <button
          className="add-book-btn"
          onClick={() => onNavigate("Browse Books")}
        >
          <BookOpen size={17} />
          Browse Books
        </button>

        <button
          className="add-book-btn"
          onClick={() => onNavigate("My Fines")}
        >
          <Wallet size={17} />
          View My Fines
        </button>
      </div>

    </div>
  );
}

export default StudentDashboard;
