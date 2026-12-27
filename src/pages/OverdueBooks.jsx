import { useEffect, useState } from "react";
import "./IssueBooks.css";

const API_URL = "http://https://booksphere-backend-gz16.onrender.com/api";

function OverdueBooks() {
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: "Bearer " + token,
    "Content-Type": "application/json"
  };

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL + "/borrows", {
        headers
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load overdue records.");
      }

      setBorrows(data.borrows || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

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

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN");
  };

  // Only currently issued and overdue books
  const overdueBooks = borrows.filter(
    (borrow) =>
      String(borrow.status).toLowerCase() === "issued" &&
      getOverdueDays(borrow.dueDate) > 0
  );

  const totalFine = overdueBooks.reduce(
    (total, borrow) =>
      total + getOverdueDays(borrow.dueDate) * 5,
    0
  );

  const uniqueStudents = new Set(
    overdueBooks.map((borrow) => borrow.student?._id)
  );

  return (
    <div className="issue-page">

      {/* Heading */}
      <div className="issue-heading">
        <h1>Overdue Books</h1>
        <p>
          Monitor overdue books and track estimated outstanding fines.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="issue-stats">

        <div className="issue-stat-card">
          <div className="issue-stat-icon blue">📚</div>
          <div>
            <h3>{overdueBooks.length}</h3>
            <p>Overdue Books</p>
          </div>
        </div>

        <div className="issue-stat-card">
          <div className="issue-stat-icon purple">👨‍🎓</div>
          <div>
            <h3>{uniqueStudents.size}</h3>
            <p>Students with Overdue Books</p>
          </div>
        </div>

        <div className="issue-stat-card">
          <div className="issue-stat-icon green">₹</div>
          <div>
            <h3>₹{totalFine}</h3>
            <p>Estimated Outstanding Fine</p>
          </div>
        </div>

      </div>

      {/* Error Message */}
      {error && (
        <div className="issue-message issue-error">
          {error}
        </div>
      )}

      {/* Overdue Books Table */}
      <div className="issue-table-card">

        <h2 className="issue-section-title">
          Overdue Books List
        </h2>

        <div className="issue-table-wrapper">

          <table className="issue-table">

            <thead>
              <tr>
                <th>Student Name</th>
                <th>Book Title</th>
                <th>Due Date</th>
                <th>Overdue Days</th>
                <th>Estimated Fine</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {overdueBooks.map((borrow) => {

                const overdueDays = getOverdueDays(
                  borrow.dueDate
                );

                const fine = overdueDays * 5;

                return (
                  <tr key={borrow._id}>

                    <td>
                      <strong>
                        {borrow.student?.user?.name || "N/A"}
                      </strong>
                      <br />
                      <small>
                        {borrow.student?.studentId || ""}
                      </small>
                    </td>

                    <td>
                      {borrow.book?.title || "N/A"}
                    </td>

                    <td>
                      {formatDate(borrow.dueDate)}
                    </td>

                    <td>
                      <span style={{
                        color: "#dc2626",
                        fontWeight: 700
                      }}>
                        {overdueDays} days
                      </span>
                    </td>

                    <td>
                      <strong>₹{fine}</strong>
                    </td>

                    <td>
                      <span style={{
                        background: "#fee2e2",
                        color: "#b91c1c",
                        padding: "6px 12px",
                        borderRadius: "20px",
                        fontSize: "12px",
                        fontWeight: 600
                      }}>
                        Overdue
                      </span>
                    </td>

                  </tr>
                );
              })}

              {!loading && overdueBooks.length === 0 && (
                <tr>
                  <td colSpan="6">
                    No overdue books found. Great job!
                  </td>
                </tr>
              )}

            </tbody>

          </table>

          {loading && (
            <p>Loading overdue books...</p>
          )}

        </div>

      </div>

    </div>
  );
}

export default OverdueBooks;