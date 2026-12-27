
import { useEffect, useState } from "react";
import {
  RefreshCw,
  CheckCircle,
  XCircle,
  BookOpen
} from "lucide-react";

const API_URL = "https://booksphere-backend-gz16.onrender.com/api";

function BookAcquisitionManagement() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState("");
  const [remarks, setRemarks] = useState({});
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`,
    "Content-Type": "application/json"
  });

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/book-acquisitions`,
        { headers: getHeaders() }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load book suggestions."
        );
      }

      setRequests(data.requests || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleReview = async (requestId, status) => {
    const action = status === "approved" ? "approve" : "reject";

    if (
      !window.confirm(
        `Are you sure you want to ${action} this suggestion?`
      )
    ) {
      return;
    }

    try {
      setReviewingId(requestId);
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/book-acquisitions/${requestId}/review`,
        {
          method: "PUT",
          headers: getHeaders(),
          body: JSON.stringify({
            status,
            remarks: remarks[requestId] || ""
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to review this suggestion."
        );
      }

      setRequests((previous) =>
        previous.map((request) =>
          request._id === requestId
            ? data.request
            : request
        )
      );

      setMessage(
        data.message || "Suggestion reviewed successfully."
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setReviewingId("");
    }
  };

  const filteredRequests = requests.filter((request) =>
    filter === "all" ? true : request.status === filter
  );

  const getStudentName = (request) =>
    request.student?.user?.name || "Student";

  const getStudentEmail = (request) =>
    request.student?.user?.email || "N/A";

  return (
    <div className="dashboard-content">
      <div className="books-page-header">
        <div>
          <h2>Manage Book Suggestions</h2>
          <p>
            Review books suggested by students for the college library.
          </p>
        </div>

        <button
          className="add-book-btn"
          onClick={fetchRequests}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => setError("")}>Close</button>
        </div>
      )}

      {message && (
        <div className="profile-success">
          {message}
        </div>
      )}

      <div className="books-summary">
        <div className="books-summary-icon">
          <BookOpen size={25} />
        </div>

        <div>
          <p>Total Book Suggestions</p>
          <h2>{requests.length}</h2>
        </div>
      </div>

      <section className="recent-books">
        <div className="books-page-header">
          <div>
            <h3>Student Suggestions</h3>
            <p>
              Approve or reject pending book suggestions.
            </p>
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{
              padding: "10px",
              borderRadius: "8px",
              border: "1px solid #ddd"
            }}
          >
            <option value="all">All Suggestions</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {loading ? (
          <div className="table-container">
            <p style={{ padding: "25px", textAlign: "center" }}>
              Loading book suggestions...
            </p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="table-container">
            <p style={{ padding: "30px", textAlign: "center" }}>
              No book suggestions found.
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>BOOK</th>
                  <th>AUTHOR</th>
                  <th>ISBN</th>
                  <th>REQUESTED BY</th>
                  <th>DATE</th>
                  <th>STATUS</th>
                  <th>REMARKS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredRequests.map((request) => (
                  <tr key={request._id}>
                    <td className="book-title">
                      <strong>{request.title}</strong>
                      {request.publisher && (
                        <small style={{ display: "block" }}>
                          {request.publisher}
                        </small>
                      )}
                    </td>

                    <td>
                      {(request.authors || []).join(", ") || "N/A"}
                    </td>

                    <td>{request.isbn || "N/A"}</td>

                    <td>
                      <strong>{getStudentName(request)}</strong>
                      <small style={{ display: "block" }}>
                        {getStudentEmail(request)}
                      </small>
                      <small>
                        ID: {request.student?.studentId || "N/A"}
                      </small>
                    </td>

                    <td>
                      {new Date(
                        request.createdAt
                      ).toLocaleDateString()}
                    </td>

                    <td>
                      <span
                        className={`status-badge ${
                          request.status === "approved"
                            ? "available"
                            : request.status === "rejected"
                              ? "issued"
                              : ""
                        }`}
                      >
                        {request.status.toUpperCase()}
                      </span>
                    </td>

                    <td>
                      {request.status === "pending" ? (
                        <input
                          type="text"
                          placeholder="Optional remarks"
                          value={remarks[request._id] || ""}
                          onChange={(e) =>
                            setRemarks((previous) => ({
                              ...previous,
                              [request._id]: e.target.value
                            }))
                          }
                          style={{
                            width: "140px",
                            padding: "8px",
                            border: "1px solid #ddd",
                            borderRadius: "6px"
                          }}
                        />
                      ) : (
                        request.remarks || "N/A"
                      )}
                    </td>

                    <td>
                      {request.status === "pending" ? (
                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            flexWrap: "wrap"
                          }}
                        >
                          <button
                            className="add-book-btn"
                            disabled={reviewingId === request._id}
                            onClick={() =>
                              handleReview(request._id, "approved")
                            }
                          >
                            <CheckCircle size={15} />
                            {reviewingId === request._id
                              ? "Saving..."
                              : "Approve"}
                          </button>

                          <button
                            className="add-book-btn"
                            disabled={reviewingId === request._id}
                            onClick={() =>
                              handleReview(request._id, "rejected")
                            }
                          >
                            <XCircle size={15} />
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span>Reviewed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default BookAcquisitionManagement;
