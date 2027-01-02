import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getContacts, getStoredToken, getProfile, logoutUser } from '../services/api';
import CreateContactModal from '../components/CreateContactModal';
import EditContactModal from '../components/EditContactModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import ViewContactModal from '../components/ViewContactModal';

const Contacts = () => {
  const [contacts, setContacts] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editContact, setEditContact] = useState(null);
  const [deleteContact, setDeleteContact] = useState(null);
  const [viewContact, setViewContact] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState(null);
  const debounceRef = useRef(null);
  const navigate = useNavigate();
  const [tabToken] = useState(() => getStoredToken());

  const fetchContacts = useCallback(async (pageNum, search = searchQuery) => {
    setLoading(true);
    try {
      const res = await getContacts(pageNum, 10, search, tabToken);
      setContacts(res.data.content);
      setPage(res.data.number);
      setTotalPages(res.data.totalPages);
      setTotalElements(res.data.totalElements);
      setError('');
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) navigate('/login');
      else setError('Failed to load contacts.');
    } finally { setLoading(false); }
  }, [navigate, tabToken, searchQuery]);

  useEffect(() => {
    if (!tabToken) { navigate('/login'); return; }
    fetchContacts(0);
  }, [navigate, tabToken, fetchContacts]);

  useEffect(() => {
    if (!tabToken) return;
    getProfile(tabToken)
      .then((res) => setUser(res.data))
      .catch(() => { /* silently ignore */ });
  }, [tabToken]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchContacts(0, value);
    }, 300);
  };

  const clearSearch = () => {
    setSearchQuery('');
    if (debounceRef.current) clearTimeout(debounceRef.current);
    fetchContacts(0, '');
  };

  const handleLogout = async () => {
    try {
      await logoutUser(tabToken);
    } catch (e) {
      console.error('Logout API failed:', e);
    }
    try {
      localStorage.removeItem('token');
      sessionStorage.removeItem('token');
    } catch (e) {
      console.error(e);
    }
    navigate('/login');
  };

  return (
    <div className="flex h-screen w-full bg-[#F8F9FA] font-sans">
      {/* Desktop Sidebar */}
      <div className="w-[250px] bg-white border-r border-gray-200 flex-col justify-between py-6 px-4 shadow-sm hidden md:flex">
        <div>
          <div className="flex items-center gap-2 mb-8 px-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"></path></svg>
            </div>
            <span className="font-bold text-gray-900 leading-tight">Contact<br/><span className="text-sm font-medium">Management System</span></span>
          </div>
          <div className="space-y-1">
            <Link to="/contacts" className="flex items-center gap-3 px-3 py-2.5 bg-blue-50 text-blue-700 rounded-lg">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
              <span className="font-medium text-sm">All Contacts</span>
            </Link>
            <Link to="/profile" className="flex items-center gap-3 px-3 py-2.5 text-gray-600 hover:bg-gray-50 rounded-lg">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
              <span className="font-medium text-sm">My Profile</span>
            </Link>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1">
            </path>
          </svg>
          <span className="font-medium text-sm">Logout</span>
        </button>
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-y-auto">
        {/* Mobile Top Bar */}
        <div className="md:hidden flex items-center justify-between bg-white border-b border-gray-200 px-4 py-3">
          <span className="font-bold text-blue-600 text-sm">Contact Manager</span>
          <div className="flex items-center gap-3">
            <Link to="/profile" className="text-blue-600 text-sm font-medium">Profile</Link>
            <button onClick={handleLogout} className="text-red-600 text-sm font-medium">Logout</button>
          </div>
        </div>

        {/* Top Nav (desktop) */}
        <div className="hidden md:flex bg-white border-b border-gray-200 h-16 items-center justify-between px-8">
          <h1 className="text-xl font-bold text-gray-800">All Contacts</h1>
          {user && (
            <div className="flex items-center gap-2">
              {user.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt="DP"
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm font-bold text-gray-600">
                  {user.firstName?.[0]}{user.lastName?.[0]}
                </div>
              )}
              <span className="text-sm font-medium text-gray-700">
                {user.firstName} {user.lastName}
              </span>
            </div>
          )}
        </div>

        <div className="p-8 max-w-6xl mx-auto w-full">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-2xl font-bold text-gray-900">My Contacts</h2>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
            >
              + Add New Contact
            </button>
          </div>
          <p className="text-sm text-gray-500 mb-6">{totalElements} total contacts</p>

          <div className="flex gap-3 mb-4">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"></path>
                </svg>
              </span>
              <input
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search by first name or last name..."
                className="w-full border border-gray-200 bg-white rounded-lg pl-9 pr-9 py-2 text-sm transition-all focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full p-0.5 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                </button>
              )}
            </div>
            <select className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100">
              <option>Sort: First Name (A-Z)</option>
            </select>
          </div>

          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : error ? (
            <div className="text-center py-8 text-red-500">{error}</div>
          ) : contacts.length === 0 ? (
            <div className="bg-white rounded-xl p-8 text-center text-gray-500">
              {searchQuery ? 'No contacts found.' : 'No contacts yet.'}
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase w-12">S.No</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Name</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Title</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Email</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Phone</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.map((c, index) => (
                    <tr key={c.id} className="border-b last:border-b-0 hover:bg-gray-50">
                      <td className="px-4 py-4 text-sm text-gray-500 font-medium">
                        {page * 10 + index + 1}
                      </td>
                      <td
                        className="px-6 py-4 text-sm font-medium text-gray-900 cursor-pointer hover:text-blue-600"
                        onClick={() => setViewContact(c)}
                        title="View contact"
                      >
                        {c.firstName} {c.lastName}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{c.title || '—'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{c.emails?.[0]?.address || '—'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{c.phones?.[0]?.number || '—'}</td>
                      <td className="px-6 py-4 text-sm">
                        <div className="flex gap-3">
                          <button
                            onClick={() => setViewContact(c)}
                            aria-label={`View ${c.firstName} ${c.lastName}`}
                            className="text-gray-600 hover:text-gray-800"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                          </button>
                          <button
                            onClick={() => setEditContact(c)}
                            aria-label={`Edit ${c.firstName} ${c.lastName}`}
                            className="text-blue-600 hover:text-blue-700"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                          </button>
                          <button
                            onClick={() => setDeleteContact(c)}
                            aria-label={`Delete ${c.firstName} ${c.lastName}`}
                            className="text-red-600 hover:text-red-700"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex justify-between items-center px-6 py-4 border-t bg-gray-50">
                <button disabled={page === 0} onClick={() => fetchContacts(page - 1)} className="px-4 py-2 text-sm bg-white border rounded-lg disabled:opacity-50">Previous</button>
                <span className="text-sm text-gray-600">Page {page + 1} of {totalPages}</span>
                <button disabled={page >= totalPages - 1} onClick={() => fetchContacts(page + 1)} className="px-4 py-2 text-sm bg-white border rounded-lg disabled:opacity-50">Next</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <CreateContactModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => fetchContacts(0)}
        token={tabToken}
      />
      <EditContactModal
        isOpen={!!editContact}
        onClose={() => setEditContact(null)}
        onSuccess={() => fetchContacts(page)}
        token={tabToken}
        contact={editContact}
      />
      <DeleteConfirmModal
        isOpen={!!deleteContact}
        onClose={() => setDeleteContact(null)}
        onSuccess={() => fetchContacts(page)}
        token={tabToken}
        contact={deleteContact}
      />
      <ViewContactModal
        isOpen={!!viewContact}
        onClose={() => setViewContact(null)}
        contact={viewContact}
      />
    </div>
  );
};

export default Contacts;