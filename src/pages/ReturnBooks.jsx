import { useEffect, useState } from "react";
import "./IssueBooks.css";

const API_URL = "http://https://booksphere-backend-gz16.onrender.com/api";

function ReturnBooks() {
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [returningId, setReturningId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: "Bearer " + token,
    "Content-Type": "application/json"
  };

  const loadBorrows = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL + "/borrows", {
        headers
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load borrow records.");
      }

      setBorrows(data.borrows || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBorrows();
  }, []);

  const activeBorrows = borrows.filter(
    (borrow) =>
      String(borrow.status).toLowerCase() === "issued"
  );

  const returnedBorrows = borrows.filter(
    (borrow) =>
      String(borrow.status).toLowerCase() === "returned"
  );

  const getOverdueDays = (dueDate) => {
    if (!dueDate) return 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);

    return Math.max(
      0,
      Math.floor((today - due) / (1000 * 60 * 60 * 24))
    );
  };

  const handleReturn = async (borrowId) => {
    const confirmed = window.confirm(
      "Are you sure you want to return this book?"
    );

    if (!confirmed) return;

    setMessage("");
    setError("");
    setReturningId(borrowId);

    try {
      const response = await fetch(
        API_URL + "/borrows/return/" + borrowId,
        {
          method: "PUT",
          headers
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Book return failed.");
      }

      const fine =
        data.borrow?.fineAmount ?? data.fineAmount;

      setMessage(
        fine !== undefined
          ? "Book returned successfully! Fine: ₹" + fine
          : "Book returned successfully!"
      );

      await loadBorrows();

    } catch (err) {
      setError(err.message);
    } finally {
      setReturningId("");
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN");
  };

  return (
    <div className="issue-page">

      {/* Heading */}
      <div className="issue-heading">
        <h1>Return Books</h1>
        <p>
          Manage returned books and track outstanding overdue fines.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="issue-stats">

        <div className="issue-stat-card">
          <div className="issue-stat-icon blue">📚</div>
          <div>
            <h3>{activeBorrows.length}</h3>
            <p>Books Not Returned</p>
          </div>
        </div>

        <div className="issue-stat-card">
          <div className="issue-stat-icon green">✓</div>
          <div>
            <h3>{returnedBorrows.length}</h3>
            <p>Books Returned</p>
          </div>
        </div>

        <div className="issue-stat-card">
          <div className="issue-stat-icon purple">⚠️</div>
          <div>
            <h3>
              {activeBorrows.filter(
                (borrow) => getOverdueDays(borrow.dueDate) > 0
              ).length}
            </h3>
            <p>Overdue Books</p>
          </div>
        </div>

      </div>

      {/* Messages */}
      {message && (
        <div className="issue-message issue-success">
          ✓ {message}
        </div>
      )}

      {error && (
        <div className="issue-message issue-error">
          {error}
        </div>
      )}

      {/* Active Borrowed Books */}
      <div className="issue-table-card">

        <h2 className="issue-section-title">
          Books Awaiting Return
        </h2>

        <div className="issue-table-wrapper">

          <table className="issue-table">

            <thead>
              <tr>
                <th>Student</th>
                <th>Book Title</th>
                <th>Due Date</th>
                <th>Overdue Days</th>
                <th>Estimated Fine</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {activeBorrows.map((borrow) => {
                const overdueDays = getOverdueDays(borrow.dueDate);
                const estimatedFine = overdueDays * 5;

                return (
                  <tr key={borrow._id}>

                    <td>
                      {borrow.student?.user?.name || "N/A"}
                    </td>

                    <td>
                      {borrow.book?.title || "N/A"}
                    </td>

                    <td>
                      {formatDate(borrow.dueDate)}
                    </td>

                    <td>
                      {overdueDays > 0 ? (
                        <span style={{ color: "#dc2626", fontWeight: 600 }}>
                          {overdueDays} days
                        </span>
                      ) : (
                        <span style={{ color: "#16a34a" }}>
                          On time
                        </span>
                      )}
                    </td>

                    <td>
                      <strong>₹{estimatedFine}</strong>
                    </td>

                    <td>
                      <button
                        onClick={() => handleReturn(borrow._id)}
                        disabled={returningId === borrow._id}
                        style={{
                          background: "#2563eb",
                          color: "white",
                          border: "none",
                          padding: "9px 15px",
                          borderRadius: "7px",
                          cursor: "pointer",
                          fontWeight: 600,
                          opacity:
                            returningId === borrow._id ? 0.6 : 1
                        }}
                      >
                        {returningId === borrow._id
                          ? "Returning..."
                          : "Return Book"}
                      </button>
                    </td>

                  </tr>
                );
              })}

              {!loading && activeBorrows.length === 0 && (
                <tr>
                  <td colSpan="6">
                    No books are currently awaiting return.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

          {loading && <p>Loading borrow records...</p>}

        </div>

      </div>

      {/* Returned Books History */}
      <div className="issue-table-card">

        <h2 className="issue-section-title">
          Returned Books History
        </h2>

        <div className="issue-table-wrapper">

          <table className="issue-table">

            <thead>
              <tr>
                <th>Student</th>
                <th>Book Title</th>
                <th>Due Date</th>
                <th>Return Date</th>
                <th>Fine Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {returnedBorrows.map((borrow) => (
                <tr key={borrow._id}>

                  <td>
                    {borrow.student?.user?.name || "N/A"}
                  </td>

                  <td>
                    {borrow.book?.title || "N/A"}
                  </td>

                  <td>
                    {formatDate(borrow.dueDate)}
                  </td>

                  <td>
                    {formatDate(borrow.returnDate)}
                  </td>

                  <td>
                    ₹{borrow.fineAmount || 0}
                  </td>

                  <td>
                    <span className="issue-status">
                      Returned
                    </span>
                  </td>

                </tr>
              ))}

              {returnedBorrows.length === 0 && (
                <tr>
                  <td colSpan="6">
                    No returned books found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default ReturnBooks;