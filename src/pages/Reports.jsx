import { useEffect, useState } from "react";
import "./Reports.css";

const API_URL = "http://https://booksphere-backend-gz16.onrender.com/api";

function Reports() {
  const [books, setBooks] = useState([]);
  const [students, setStudents] = useState([]);
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: "Bearer " + token,
    "Content-Type": "application/json"
  };

  useEffect(() => {
    const loadReports = async () => {
      try {
        setLoading(true);

        const [bookResponse, studentResponse, borrowResponse] =
          await Promise.all([
            fetch(API_URL + "/books", { headers }),
            fetch(API_URL + "/students", { headers }),
            fetch(API_URL + "/borrows", { headers })
          ]);

        const bookData = await bookResponse.json();
        const studentData = await studentResponse.json();
        const borrowData = await borrowResponse.json();

        if (
          !bookResponse.ok ||
          !studentResponse.ok ||
          !borrowResponse.ok
        ) {
          throw new Error("Unable to load report data.");
        }

        setBooks(
          Array.isArray(bookData)
            ? bookData
            : bookData.books || []
        );

        setStudents(studentData.students || []);
        setBorrows(borrowData.borrows || []);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, []);

  const availableBooks = books.filter(
    book => book.status === "available"
  ).length;

  const issuedBooks = borrows.filter(
    borrow => borrow.status === "issued"
  );

  const returnedBooks = borrows.filter(
    borrow => borrow.status === "returned"
  );

  const getOverdueDays = (date) => {
    if (!date) return 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(date);
    due.setHours(0, 0, 0, 0);

    return Math.max(
      0,
      Math.floor((today - due) / 86400000)
    );
  };

  const overdueBooks = issuedBooks.filter(
    borrow => getOverdueDays(borrow.dueDate) > 0
  );

  const estimatedOverdueFine = overdueBooks.reduce(
    (total, borrow) =>
      total + getOverdueDays(borrow.dueDate) * 5,
    0
  );

  // Monthly issue and return statistics
  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    const month = date.getMonth();
    const year = date.getFullYear();

    const issued = borrows.filter(borrow => {
      const borrowDate = new Date(borrow.createdAt);

      return (
        borrowDate.getMonth() === month &&
        borrowDate.getFullYear() === year
      );
    }).length;

    const returned = returnedBooks.filter(borrow => {
      if (!borrow.returnDate) return false;

      const returnDate = new Date(borrow.returnDate);

      return (
        returnDate.getMonth() === month &&
        returnDate.getFullYear() === year
      );
    }).length;

    return {
      month: date.toLocaleString("en-IN", { month: "short" }),
      issued,
      returned
    };
  });

  const maxChartValue = Math.max(
    1,
    ...monthlyData.flatMap(item => [
      item.issued,
      item.returned
    ])
  );

  // Most borrowed books
  const bookCounts = {};

  borrows.forEach(borrow => {
    const book = borrow.book;

    if (book?._id) {
      if (!bookCounts[book._id]) {
        bookCounts[book._id] = {
          title: book.title,
          count: 0
        };
      }

      bookCounts[book._id].count++;
    }
  });

  const popularBooks = Object.values(bookCounts)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const formatDate = date =>
    new Date(date).toLocaleDateString("en-IN");

  if (loading) {
    return (
      <div className="reports-page">
        <p>Loading reports...</p>
      </div>
    );
  }

  return (
    <div className="reports-page">

      <div className="reports-heading">
        <div>
          <h1>Reports & Analytics</h1>
          <p>Monitor library performance and borrowing activities.</p>
        </div>

        <button
          className="reports-refresh-btn"
          onClick={() => window.location.reload()}
        >
          ↻ Refresh Reports
        </button>
      </div>

      {error && (
        <div className="issue-message issue-error">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="reports-stats">

        <div className="reports-stat-card">
          <span>📚</span>
          <div>
            <h3>{books.length}</h3>
            <p>Total Books</p>
          </div>
        </div>

        <div className="reports-stat-card">
          <span>📖</span>
          <div>
            <h3>{availableBooks}</h3>
            <p>Available Books</p>
          </div>
        </div>

        <div className="reports-stat-card">
          <span>👨‍🎓</span>
          <div>
            <h3>{students.length}</h3>
            <p>Registered Students</p>
          </div>
        </div>

        <div className="reports-stat-card">
          <span>📤</span>
          <div>
            <h3>{issuedBooks.length}</h3>
            <p>Currently Issued</p>
          </div>
        </div>

        <div className="reports-stat-card">
          <span>⚠️</span>
          <div>
            <h3>{overdueBooks.length}</h3>
            <p>Overdue Books</p>
          </div>
        </div>

        <div className="reports-stat-card">
          <span>💰</span>
          <div>
            <h3>₹{estimatedOverdueFine}</h3>
            <p>Estimated Overdue Fine</p>
          </div>
        </div>

      </div>

      {/* Monthly Chart */}
      <div className="reports-card">

        <h2>Monthly Library Activity</h2>
        <p className="reports-subtitle">
          Book issues and returns over the last six months.
        </p>

        <div className="reports-legend">
          <span>🟦 Books Issued</span>
          <span>🟩 Books Returned</span>
        </div>

        <div className="reports-chart">

          {monthlyData.map((item, index) => (
            <div className="reports-chart-column" key={index}>

              <div className="reports-bars">

                <div
                  className="reports-bar issued-bar"
                  style={{
                    height:
                      Math.max(
                        item.issued > 0 ? 5 : 0,
                        (item.issued / maxChartValue) * 160
                      ) + "px"
                  }}
                  title={"Issued: " + item.issued}
                />

                <div
                  className="reports-bar returned-bar"
                  style={{
                    height:
                      Math.max(
                        item.returned > 0 ? 5 : 0,
                        (item.returned / maxChartValue) * 160
                      ) + "px"
                  }}
                  title={"Returned: " + item.returned}
                />

              </div>

              <span>{item.month}</span>

            </div>
          ))}

        </div>

      </div>

      {/* Popular Books */}
      <div className="reports-card">

        <h2>Most Borrowed Books</h2>
        <p className="reports-subtitle">
          Top five books based on borrowing records.
        </p>

        <div className="reports-table-wrapper">

          <table className="issue-table">

            <thead>
              <tr>
                <th>Rank</th>
                <th>Book Title</th>
                <th>Times Borrowed</th>
              </tr>
            </thead>

            <tbody>

              {popularBooks.map((book, index) => (
                <tr key={index}>
                  <td>#{index + 1}</td>
                  <td>{book.title}</td>
                  <td>{book.count}</td>
                </tr>
              ))}

              {popularBooks.length === 0 && (
                <tr>
                  <td colSpan="3">
                    No borrowing records available.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* Recent Transactions */}
      <div className="reports-card">

        <h2>Recent Library Activities</h2>

        <div className="reports-table-wrapper">

          <table className="issue-table">

            <thead>
              <tr>
                <th>Student</th>
                <th>Book</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {[...borrows]
                .sort(
                  (a, b) =>
                    new Date(b.createdAt) -
                    new Date(a.createdAt)
                )
                .slice(0, 10)
                .map(borrow => (
                  <tr key={borrow._id}>
                    <td>
                      {borrow.student?.user?.name || "N/A"}
                    </td>

                    <td>
                      {borrow.book?.title || "N/A"}
                    </td>

                    <td>
                      {borrow.createdAt
                        ? formatDate(borrow.createdAt)
                        : "N/A"}
                    </td>

                    <td>
                      {borrow.dueDate
                        ? formatDate(borrow.dueDate)
                        : "N/A"}
                    </td>

                    <td>{borrow.status}</td>
                  </tr>
                ))}

              {borrows.length === 0 && (
                <tr>
                  <td colSpan="5">
                    No library activities found.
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

export default Reports;
