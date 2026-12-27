
import { useEffect, useState } from "react";
import "./IssueBooks.css";

const API_URL = "http://https://booksphere-backend-gz16.onrender.com/api";

function IssueBooks() {
  const [students, setStudents] = useState([]);
  const [books, setBooks] = useState([]);
  const [borrows, setBorrows] = useState([]);
  const [approvedRequests, setApprovedRequests] = useState([]);

  const [studentId, setStudentId] = useState("");
  const [bookId, setBookId] = useState("");
  const [dueDate, setDueDate] = useState("");

  const [extensionDates, setExtensionDates] = useState({});
  const [extendingId, setExtendingId] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: "Bearer " + token,
    "Content-Type": "application/json"
  };

  const loadData = async () => {
    try {
      const [
        studentResponse,
        bookResponse,
        borrowResponse,
        requestResponse
      ] = await Promise.all([
        fetch(API_URL + "/students", { headers }),
        fetch(API_URL + "/books", { headers }),
        fetch(API_URL + "/borrows", { headers }),
        fetch(API_URL + "/requests", { headers })
      ]);

      const studentData = await studentResponse.json();
      const bookData = await bookResponse.json();
      const borrowData = await borrowResponse.json();
      const requestData = await requestResponse.json();

      if (
        !studentResponse.ok ||
        !bookResponse.ok ||
        !borrowResponse.ok ||
        !requestResponse.ok
      ) {
        throw new Error(
          studentData.message ||
          bookData.message ||
          borrowData.message ||
          requestData.message ||
          "Unable to load data."
        );
      }

      setStudents(
        (studentData.students || []).filter(
          (student) => student.isActive !== false
        )
      );

      const allBooks = Array.isArray(bookData)
        ? bookData
        : bookData.books || [];

      setBooks(allBooks);
      setBorrows(borrowData.borrows || []);

      setApprovedRequests(
        (requestData.requests || []).filter(
          (request) => request.status === "approved"
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const studentApprovedRequests = approvedRequests.filter(
    (request) =>
      String(request.student?._id || request.student) === String(studentId)
  );

  const eligibleBooks = books.filter((book) => {
    if (book.status === "available") {
      return true;
    }

    if (book.status === "reserved") {
      return studentApprovedRequests.some(
        (request) =>
          String(request.book?._id || request.book) === String(book._id)
      );
    }

    return false;
  });

  const handleIssue = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!studentId || !bookId || !dueDate) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(API_URL + "/borrows/issue", {
        method: "POST",
        headers,
        body: JSON.stringify({
          studentId,
          bookId,
          dueDate
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Book issue failed.");
      }

      setMessage("Book issued successfully!");

      setStudentId("");
      setBookId("");
      setDueDate("");

      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Extend the due date of an issued book
  const handleExtendDueDate = async (borrowId) => {
    const newDueDate = extensionDates[borrowId];

    setMessage("");
    setError("");

    if (!newDueDate) {
      setError("Please select a new due date.");
      return;
    }

    setExtendingId(borrowId);

    try {
      const response = await fetch(
        `${API_URL}/borrows/extend/${borrowId}`,
        {
          method: "PUT",
          headers,
          body: JSON.stringify({ newDueDate })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to extend due date."
        );
      }

      setMessage("Due date extended successfully!");

      setExtensionDates((previous) => ({
        ...previous,
        [borrowId]: ""
      }));

      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setExtendingId("");
    }
  };

  const activeIssues = borrows.filter(
    (borrow) => String(borrow.status).toLowerCase() === "issued"
  );

  const availableBooksCount = books.filter(
    (book) => book.status === "available"
  ).length;

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-IN");
  };

  const getMinimumExtensionDate = (currentDueDate) => {
    const current = new Date(currentDueDate);
    const minimum = new Date(
      Math.max(Date.now(), current.getTime()) + 86400000
    );

    const year = minimum.getFullYear();
    const month = String(minimum.getMonth() + 1).padStart(2, "0");
    const day = String(minimum.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  return (
    <div className="issue-page">
      <div className="issue-heading">
        <h1>Issue Books</h1>
        <p>Manage book issues and track borrowed books.</p>
      </div>

      <div className="issue-stats">
        <div className="issue-stat-card">
          <div className="issue-stat-icon blue">📚</div>
          <div>
            <h3>{activeIssues.length}</h3>
            <p>Total Issued</p>
          </div>
        </div>

        <div className="issue-stat-card">
          <div className="issue-stat-icon green">📖</div>
          <div>
            <h3>{availableBooksCount}</h3>
            <p>Available Books</p>
          </div>
        </div>

        <div className="issue-stat-card">
          <div className="issue-stat-icon purple">👨‍🎓</div>
          <div>
            <h3>{students.length}</h3>
            <p>Active Members</p>
          </div>
        </div>
      </div>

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

      <div className="issue-form-card">
        <h2 className="issue-section-title">Issue a New Book</h2>

        <form onSubmit={handleIssue}>
          <div className="issue-form-grid">
            <div className="issue-field">
              <label>Select Student</label>

              <select
                value={studentId}
                onChange={(e) => {
                  setStudentId(e.target.value);
                  setBookId("");
                }}
              >
                <option value="">Choose Student</option>

                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.user?.name || "Unknown Student"}
                    {" - "}
                    {student.studentId}
                  </option>
                ))}
              </select>
            </div>

            <div className="issue-field">
              <label>Select Book</label>

              <select
                value={bookId}
                onChange={(e) => setBookId(e.target.value)}
                disabled={!studentId}
              >
                <option value="">Choose Book</option>

                {eligibleBooks.map((book) => (
                  <option key={book._id} value={book._id}>
                    {book.title}
                    {" - "}
                    {book.accessionNumber}
                    {book.status === "reserved"
                      ? " (Approved Reservation)"
                      : " (Available)"}
                  </option>
                ))}
              </select>

              {studentId && eligibleBooks.length === 0 && (
                <small>No eligible books for this student.</small>
              )}
            </div>

            <div className="issue-field">
              <label>Due Date</label>

              <input
                type="date"
                value={dueDate}
                min={new Date().toLocaleDateString("en-CA")}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            className="issue-submit-btn"
            disabled={loading}
          >
            {loading ? "Issuing Book..." : "+ Issue Book"}
          </button>
        </form>
      </div>

      <div className="issue-table-card">
        <h2 className="issue-section-title">Active Issues</h2>

        <div className="issue-table-wrapper">
          <table className="issue-table">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Book Title</th>
                <th>Accession Number</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Extend Due Date</th>
              </tr>
            </thead>

            <tbody>
              {activeIssues.map((borrow) => (
                <tr key={borrow._id}>
                  <td>{borrow.student?.user?.name || "N/A"}</td>
                  <td>{borrow.book?.title || "N/A"}</td>
                  <td>{borrow.book?.accessionNumber || "N/A"}</td>
                  <td>{formatDate(borrow.issueDate || borrow.createdAt)}</td>
                  <td>{formatDate(borrow.dueDate)}</td>

                  <td>
                    <span className="issue-status">Issued</span>
                  </td>

                  <td>
                    <div className="extension-controls">
                      <input
                        type="date"
                        min={getMinimumExtensionDate(borrow.dueDate)}
                        value={extensionDates[borrow._id] || ""}
                        onChange={(e) =>
                          setExtensionDates((previous) => ({
                            ...previous,
                            [borrow._id]: e.target.value
                          }))
                        }
                      />

                      <button
                        type="button"
                        onClick={() => handleExtendDueDate(borrow._id)}
                        disabled={extendingId === borrow._id}
                      >
                        {extendingId === borrow._id
                          ? "Saving..."
                          : "Extend"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {activeIssues.length === 0 && (
                <tr>
                  <td colSpan="7">No active issues found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="issue-table-card">
        <h2 className="issue-section-title">Issue History</h2>

        <div className="issue-table-wrapper">
          <table className="issue-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Book</th>
                <th>Due Date</th>
                <th>Return Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {borrows.map((borrow) => (
                <tr key={borrow._id}>
                  <td>{borrow.student?.user?.name || "N/A"}</td>
                  <td>{borrow.book?.title || "N/A"}</td>
                  <td>{formatDate(borrow.dueDate)}</td>
                  <td>{formatDate(borrow.returnDate)}</td>
                  <td>
                    <span className="issue-status">
                      {borrow.status}
                    </span>
                  </td>
                </tr>
              ))}

              {borrows.length === 0 && (
                <tr>
                  <td colSpan="5">No issue records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default IssueBooks;
