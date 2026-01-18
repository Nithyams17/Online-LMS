import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminPurchases.css';

function AdminPurchases() {
  const [purchases, setPurchases] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const navigate = useNavigate();

  useEffect(() => {
    const isAdminLoggedIn = localStorage.getItem('adminuser');
    if (!isAdminLoggedIn) {
      navigate('/adminlogin');
    } else {
      axios.get('http://localhost:3001/admin/purchases')
        .then(res => setPurchases(res.data))
        .catch(err => console.error('Error fetching admin purchases', err));
    }
  }, [navigate]);

  // Search filter
  const filteredPurchases = useMemo(() => {
    if (!searchTerm) return purchases;
    return purchases.filter(p => {
      const user = p.userId?.username?.toLowerCase() || '';
      const email = p.userId?.email?.toLowerCase() || '';
      const course = p.courseId?.title?.toLowerCase() || '';
      const term = searchTerm.toLowerCase();
      return user.includes(term) || email.includes(term) || course.includes(term);
    });
  }, [purchases, searchTerm]);

  // Sorting function
  const sortedPurchases = useMemo(() => {
    if (!sortConfig.key) return filteredPurchases;
    return [...filteredPurchases].sort((a, b) => {
      const getVal = (item) => {
        switch (sortConfig.key) {
          case 'user': return item.userId?.username?.toLowerCase() || '';
          case 'email': return item.userId?.email?.toLowerCase() || '';
          case 'course': return item.courseId?.title?.toLowerCase() || '';
          case 'price': return item.courseId?.price || 0;
          default: return '';
        }
      };
      const aVal = getVal(a);
      const bVal = getVal(b);
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredPurchases, sortConfig]);

  // Pagination slice
  const totalPages = Math.ceil(sortedPurchases.length / itemsPerPage);
  const paginatedPurchases = sortedPurchases.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortArrow = (key) => {
    if (sortConfig.key !== key) return '';
    return sortConfig.direction === 'asc' ? ' ▲' : ' ▼';
  };

  // Export CSV
  const exportToCSV = () => {
    const header = ['User', 'Email', 'Course', 'Price'];
    const rows = sortedPurchases.map(p => [
      p.userId?.username || '',
      p.userId?.email || '',
      p.courseId?.title || '',
      p.courseId?.price || ''
    ]);
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += header.join(',') + '\r\n';
    rows.forEach(rowArray => {
      csvContent += rowArray.map(field => `"${field}"`).join(',') + '\r\n';
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'purchases.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Reset filters and sorting
  const resetFilters = () => {
    setSearchTerm('');
    setSortConfig({ key: null, direction: 'asc' });
    setCurrentPage(1);
    setItemsPerPage(5);
  };

  // Highlight search term in text
  const highlightText = (text) => {
    if (!searchTerm) return text;
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return text.split(regex).map((part, i) => (
      regex.test(part) ? <mark key={i}>{part}</mark> : part
    ));
  };

  return (
    <div className="admin-purchases">
      <h2>Purchased Courses</h2>

      <div className="top-controls">
        <input
          type="text"
          placeholder="Search by user, email or course..."
          value={searchTerm}
          onChange={e => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          className="search-input"
        />

        <select
          value={itemsPerPage}
          onChange={e => {
            setItemsPerPage(Number(e.target.value));
            setCurrentPage(1);
          }}
          className="items-per-page"
          title="Items per page"
        >
          <option value={5}>5 / page</option>
          <option value={10}>10 / page</option>
          <option value={20}>20 / page</option>
        </select>

        <button onClick={resetFilters} className="reset-btn" title="Reset filters & sorting">Reset</button>
      </div>

      <p className="total-count">Total purchases: {filteredPurchases.length}</p>

      {paginatedPurchases.length === 0 ? (
        <p>No purchases found</p>
      ) : (
        <>
          <table className="purchase-table">
            <thead>
              <tr>
                <th onClick={() => requestSort('user')} className="clickable">
                  User{getSortArrow('user')}
                </th>
                <th onClick={() => requestSort('email')} className="clickable">
                  Email{getSortArrow('email')}
                </th>
                <th onClick={() => requestSort('course')} className="clickable">
                  Course{getSortArrow('course')}
                </th>
                <th onClick={() => requestSort('price')} className="clickable">
                  Price (₹){getSortArrow('price')}
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedPurchases.map((purchase, index) => (
                <tr key={index}>
                  <td>{highlightText(purchase.userId?.username || 'N/A')}</td>
                  <td>{highlightText(purchase.userId?.email || 'N/A')}</td>
                  <td>{highlightText(purchase.courseId?.title || 'N/A')}</td>
                  <td>{purchase.courseId?.price || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pagination">
            <button
              onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            <span>Page {currentPage} of {totalPages}</span>
            <button
              onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default AdminPurchases;
