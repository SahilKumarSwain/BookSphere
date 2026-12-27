
import { useState, useEffect } from "react";
import {
  Search,
  BookOpen,
  RefreshCw,
  Send
} from "lucide-react";

const API_URL = "http://https://booksphere-backend-gz16.onrender.com/api";

function BrowseBooks() {
  const [inventory, setInventory] = useState([]);
  const [results, setResults] = useState([]);
  const [search, setSearch] = useState("");
  const [requestedBooks, setRequestedBooks] = useState([]);
  const [acquisitionRequests, setAcquisitionRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [requestingId, setRequestingId] = useState("");
  const [acquisitionSubmittingId, setAcquisitionSubmittingId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [searched, setSearched] = useState(false);

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`
  });

  const normalizeISBN = (isbn) =>
    (isbn || "").replace(/[^0-9X]/gi, "").toUpperCase();

  // Load college inventory and both types of student requests
  const fetchBooks = async () => {
    try {
      setLoading(true);
      setError("");

      const [booksResponse, requestsResponse, acquisitionResponse] =
        await Promise.all([
          fetch(`${API_URL}/books`, {
            headers: getHeaders()
          }),
          fetch(`${API_URL}/requests/my-requests`, {
            headers: getHeaders()
          }),
          fetch(`${API_URL}/book-acquisitions/my-requests`, {
            headers: getHeaders()
          })
        ]);

      const booksData = await booksResponse.json();
      const requestsData = await requestsResponse.json();
      const acquisitionData = await acquisitionResponse.json();

      if (!booksResponse.ok) {
        throw new Error(
          booksData.message || "Unable to load library inventory."
        );
      }

      if (!requestsResponse.ok) {
        throw new Error(
          requestsData.message || "Unable to load your borrowing requests."
        );
      }

      if (!acquisitionResponse.ok) {
        throw new Error(
          acquisitionData.message || "Unable to load book addition requests."
        );
      }

      setInventory(booksData.books || []);

      const activeRequests = (requestsData.requests || [])
        .filter((request) =>
          ["pending", "approved"].includes(request.status)
        )
        .map((request) => request.book?._id)
        .filter(Boolean);

      setRequestedBooks(activeRequests);
      setAcquisitionRequests(acquisitionData.requests || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  // Match Open Library result with actual physical inventory
  const findLibraryBook = (openBook) => {
    const openISBN = normalizeISBN(openBook.isbn);
    const openWorkId = openBook.openLibraryWorkId || "";
    const openTitle = (openBook.title || "").trim().toLowerCase();

    const openAuthors = (openBook.authors || [])
      .map((author) => author.trim().toLowerCase());

    return inventory.filter((libraryBook) => {
      const libraryISBN = normalizeISBN(libraryBook.isbn);

      if (openISBN && libraryISBN && openISBN === libraryISBN) {
        return true;
      }

      if (
        openWorkId &&
        libraryBook.openLibraryWorkId === openWorkId
      ) {
        return true;
      }

      const libraryTitle = (libraryBook.title || "")
        .trim()
        .toLowerCase();

      const libraryAuthors = (libraryBook.authors || [])
        .map((author) => author.trim().toLowerCase());

      return (
        openTitle &&
        openTitle === libraryTitle &&
        (
          openAuthors.length === 0 ||
          openAuthors.some((author) =>
            libraryAuthors.includes(author)
          )
        )
      );
    });
  };

  // Search Open Library
  const handleSearch = async (e) => {
    e.preventDefault();

    if (!search.trim()) {
      setError("Please enter a book title, author, or ISBN.");
      return;
    }

    try {
      setSearching(true);
      setError("");
      setMessage("");
      setSearched(true);

      const response = await fetch(
        `${API_URL}/openlibrary/search?q=${encodeURIComponent(search.trim())}`,
        {
          headers: getHeaders()
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Open Library search failed.");
      }

      setResults(data.books || []);

    } catch (err) {
      setError(err.message);
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  // Request an available physical college library book
  const handleRequestBook = async (bookId) => {
    try {
      setRequestingId(bookId);
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/requests`, {
        method: "POST",
        headers: {
          ...getHeaders(),
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ bookId })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to request this book.");
      }

      setRequestedBooks((previous) =>
        previous.includes(bookId)
          ? previous
          : [...previous, bookId]
      );

      setMessage(data.message || "Book request submitted successfully.");

    } catch (err) {
      setError(err.message);
    } finally {
      setRequestingId("");
    }
  };

  // Find an existing suggestion for the same Open Library book
  const findAcquisitionRequest = (book) => {
    const isbn = normalizeISBN(book.isbn);
    const workId = book.openLibraryWorkId || "";
    const title = (book.title || "").trim().toLowerCase();

    return acquisitionRequests.find((request) => {
      if (
        workId &&
        request.openLibraryWorkId === workId
      ) {
        return true;
      }

      const requestISBN = normalizeISBN(request.isbn);

      if (isbn && requestISBN && isbn === requestISBN) {
        return true;
      }

      return (
        !workId &&
        !isbn &&
        title === (request.title || "").trim().toLowerCase()
      );
    });
  };

  // Request the college to add a book not currently in its inventory
  const handleRequestToAddBook = async (book) => {
    const requestKey =
      book.openLibraryWorkId ||
      book.isbn ||
      book.title;

    try {
      setAcquisitionSubmittingId(requestKey);
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/book-acquisitions`, {
        method: "POST",
        headers: {
          ...getHeaders(),
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: book.title,
          authors: book.authors || [],
          isbn: book.isbn || "",
          publisher: book.publisher || "",
          publishedYear: book.publishedYear || null,
          openLibraryWorkId: book.openLibraryWorkId || "",
          coverId: book.coverId || null
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to submit book addition request."
        );
      }

      setAcquisitionRequests((previous) => [
        data.request,
        ...previous
      ]);

      setMessage(
        data.message || "Book addition suggestion submitted successfully."
      );

    } catch (err) {
      setError(err.message);
    } finally {
      setAcquisitionSubmittingId("");
    }
  };

  const getAvailability = (matchingBooks) => {
    if (matchingBooks.length === 0) {
      return "Not in College Library";
    }

    if (matchingBooks.some((book) => book.status === "available")) {
      return "Available in College Library";
    }

    if (matchingBooks.some((book) => book.status === "reserved")) {
      return "Reserved";
    }

    if (matchingBooks.some((book) => book.status === "issued")) {
      return "Currently Issued";
    }

    return "Unavailable";
  };

  const getCover = (book) => {
    if (book.coverId) {
      return `https://covers.openlibrary.org/b/id/${book.coverId}-M.jpg`;
    }

    if (book.isbn) {
      return `https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg`;
    }

    return "";
  };

  return (
    <div className="dashboard-content">

      <div className="books-page-header">
        <div>
          <h2>Browse Books</h2>
          <p>
            Search books from Open Library and check their availability
            in your college library.
          </p>
        </div>

        <button
          className="add-book-btn"
          onClick={fetchBooks}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <form className="books-search" onSubmit={handleSearch}>
        <Search size={18} />

        <input
          type="text"
          placeholder="Search by book title, author or ISBN..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button type="submit" disabled={searching}>
          {searching ? "Searching..." : "Search"}
        </button>
      </form>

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
          <p>Physical Books in College Library</p>
          <h2>{loading ? "..." : inventory.length}</h2>
        </div>
      </div>

      <section className="recent-books">

        <div className="books-page-header">
          <div>
            <h3>Open Library Search Results</h3>
            <p>
              You can request available college books or suggest
              books that the college does not own.
            </p>
          </div>
        </div>

        {loading || searching ? (
          <div className="table-container">
            <p style={{ padding: "25px", textAlign: "center" }}>
              {loading
                ? "Loading library inventory..."
                : "Searching Open Library..."}
            </p>
          </div>
        ) : !searched ? (
          <div className="table-container">
            <p style={{ padding: "30px", textAlign: "center" }}>
              Enter a book title, author, or ISBN to start searching.
            </p>
          </div>
        ) : results.length === 0 ? (
          <div className="table-container">
            <p style={{ padding: "30px", textAlign: "center" }}>
              No books found. Try another search.
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>BOOK</th>
                  <th>AUTHOR</th>
                  <th>PUBLISHER</th>
                  <th>YEAR</th>
                  <th>ISBN</th>
                  <th>LIBRARY AVAILABILITY</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {results.map((book, index) => {
                  const matchingBooks = findLibraryBook(book);
                  const availability = getAvailability(matchingBooks);

                  const availableBook = matchingBooks.find(
                    (item) => item.status === "available"
                  );

                  const alreadyRequested = matchingBooks.some(
                    (item) => requestedBooks.includes(item._id)
                  );

                  const existingAcquisition =
                    findAcquisitionRequest(book);

                  const cover = getCover(book);

                  const requestKey =
                    book.openLibraryWorkId ||
                    book.isbn ||
                    book.title;

                  return (
                    <tr key={`${book.openLibraryWorkId}-${index}`}>
                      <td className="book-title">
                        <div className="book-info">
                          {cover && (
                            <img
                              className="book-cover"
                              src={cover}
                              alt={book.title}
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          )}

                          <span>{book.title || "Unknown Title"}</span>
                        </div>
                      </td>

                      <td>
                        {(book.authors || []).join(", ") || "N/A"}
                      </td>

                      <td>{book.publisher || "N/A"}</td>

                      <td>{book.publishedYear || "N/A"}</td>

                      <td>{book.isbn || "N/A"}</td>

                      <td>
                        <span
                          className={`status-badge ${
                            availability === "Available in College Library"
                              ? "available"
                              : "issued"
                          }`}
                        >
                          {availability}
                        </span>

                        {matchingBooks.length > 0 && (
                          <small style={{ display: "block", marginTop: "5px" }}>
                            Shelf: {matchingBooks[0].shelf || "N/A"} /
                            Rack: {matchingBooks[0].rack || "N/A"}
                          </small>
                        )}
                      </td>

                      <td>
                        {matchingBooks.length === 0 ? (
                          existingAcquisition &&
                          ["pending", "approved"].includes(
                            existingAcquisition.status
                          ) ? (
                            <span className="status-badge issued">
                              {existingAcquisition.status === "pending"
                                ? "Suggestion Pending"
                                : "Suggestion Approved"}
                            </span>
                          ) : (
                            <button
                              className="add-book-btn"
                              disabled={
                                acquisitionSubmittingId === requestKey
                              }
                              onClick={() =>
                                handleRequestToAddBook(book)
                              }
                            >
                              <Send size={15} />

                              {acquisitionSubmittingId === requestKey
                                ? "Sending..."
                                : existingAcquisition?.status === "rejected"
                                  ? "Request Again"
                                  : "Request to Add Book"}
                            </button>
                          )
                        ) : alreadyRequested ? (
                          <span className="status-badge issued">
                            Borrow Request Sent
                          </span>
                        ) : availableBook ? (
                          <button
                            className="add-book-btn"
                            disabled={requestingId === availableBook._id}
                            onClick={() =>
                              handleRequestBook(availableBook._id)
                            }
                          >
                            <Send size={15} />

                            {requestingId === availableBook._id
                              ? "Sending..."
                              : "Request Book"}
                          </button>
                        ) : (
                          <span>Currently Unavailable</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default BrowseBooks;
