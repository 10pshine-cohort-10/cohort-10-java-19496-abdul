import { useEffect, useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getProfile, changePassword, uploadProfilePicture, getStoredToken, logoutUser } from '../services/api';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingDP, setIsUploadingDP] = useState(false);
  const [dpMenuOpen, setDpMenuOpen] = useState(false);
  const timeoutRef = useRef(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const navigate = useNavigate();

  const [tabToken] = useState(() => getStoredToken());

  useEffect(() => {
    if (!tabToken) {
      navigate('/login');
      return;
    }

    let cancelled = false;

    getProfile(tabToken)
      .then((res) => {
        if (cancelled) return;
        setUser(res.data);
        setError('');
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.response?.status === 401 || err.response?.status === 403) {
          navigate('/login');
        } else {
          setError('Network error: Failed to load profile. Please try again later.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [navigate, tabToken]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logoutUser(tabToken);
    } catch (e) {
      console.error('Logout API failed:', e);
    }
    try {
      localStorage.removeItem('token');
      sessionStorage.removeItem('token');
    } catch (error) {
      console.error("Storage access failed during logout:", error);
    }
    navigate('/login');
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // reset so same file can be re-selected
    if (!file) return;

    // Guard: block overlapping uploads from the moment a selection starts
    if (isUploadingDP) return;

    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'Please select an image file.' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Image must be smaller than 5MB.' });
      return;
    }

    setIsUploadingDP(true);

    const reader = new FileReader();

    reader.onerror = () => {
      setMessage({ type: 'error', text: 'Failed to read the selected file. Please try another.' });
      setIsUploadingDP(false);
    };

    reader.onload = (event) => {
      const img = new Image();

      img.onerror = () => {
        setMessage({ type: 'error', text: 'Could not decode the image. Please try another file.' });
        setIsUploadingDP(false);
      };

      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const maxSize = 400;
          let width = img.width;
          let height = img.height;

          if (width > height && width > maxSize) {
            height = (height * maxSize) / width;
            width = maxSize;
          } else if (height > maxSize) {
            width = (width * maxSize) / height;
            height = maxSize;
          }

          canvas.width = Math.max(1, Math.round(width));
          canvas.height = Math.max(1, Math.round(height));
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const base64 = canvas.toDataURL('image/jpeg', 0.8);
          uploadDP(base64);
        } catch (err) {
          console.error('Canvas conversion failed:', err);
          setMessage({ type: 'error', text: 'Failed to process the image. Please try another.' });
          setIsUploadingDP(false);
        }
      };

      img.src = event.target.result;
    };

    reader.readAsDataURL(file);
  };

  const uploadDP = async (base64) => {
    setMessage({ type: '', text: '' });
    try {
      await uploadProfilePicture(base64, tabToken);
      setUser((prev) => ({ ...prev, profilePicture: base64 }));
      setMessage({ type: 'success', text: 'Profile picture updated!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Failed to upload profile picture.' });
    } finally {
      setIsUploadingDP(false);
      setDpMenuOpen(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setMessage({ type: '', text: '' });

    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match!' });
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await changePassword(
        {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        },
        tabToken
      );
      setMessage({ type: 'success', text: res.data.message });

      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setIsModalOpen(false);
        setPasswordData({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
        setMessage({ type: '', text: '' });
      }, 2000);
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to change password';
      setMessage({ type: 'error', text: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center text-gray-500">Loading...</div>;
  if (error) return <div className="flex h-screen items-center justify-center text-red-500">{error}</div>;
  if (!user) return null;

  return (
    <div className="flex h-screen w-full bg-[#F8F9FA] font-sans">
      {/* Sidebar */}
      <div className="w-[250px] bg-white border-r border-gray-200 flex flex-col justify-between py-6 px-4 shadow-sm hidden md:flex">
        <div>
          <div className="flex items-center gap-2 mb-8 px-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-md">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"></path></svg>
            </div>
            <span className="font-bold text-gray-900 leading-tight">Contact<br/><span className="text-sm font-medium">Management System</span></span>
          </div>

          <div className="space-y-1">
            <Link to="/contacts" className="flex items-center gap-3 px-3 py-2.5 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
              <span className="font-medium text-sm">All Contacts</span>
            </Link>
            <Link to="/profile" className="flex items-center gap-3 px-3 py-2.5 bg-blue-50 text-blue-700 rounded-lg transition-colors">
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

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-8">
          <h1 className="text-xl font-bold text-gray-800">My Profile</h1>
          <div className="flex items-center gap-3">
            {user.profilePicture ? (
              <img src={user.profilePicture} alt="DP" className="w-8 h-8 rounded-full object-cover" />
            ) : (
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm font-bold text-gray-600">
                {user.firstName[0]}{user.lastName[0]}
              </div>
            )}
            <span className="text-sm font-medium text-gray-700">{user.firstName} {user.lastName}</span>
          </div>
        </div>

        <div className="p-8 max-w-5xl mx-auto space-y-6">
          {/* Profile Header with DP Upload */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                {user.profilePicture ? (
                  <img
                    src={user.profilePicture}
                    alt="Profile"
                    className="w-16 h-16 rounded-full object-cover border border-gray-200"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gray-100 border border-gray-200 rounded-full flex items-center justify-center text-xl font-bold text-gray-500">
                    {user.firstName[0]}{user.lastName[0]}
                  </div>
                )}
                <button
                  onClick={() => setDpMenuOpen(!dpMenuOpen)}
                  className="absolute -bottom-1 -right-1 bg-blue-600 text-white p-1 rounded-full hover:bg-blue-700"
                  aria-label="Change profile picture"
                  disabled={isUploadingDP}
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path>
                  </svg>
                </button>

                {dpMenuOpen && (
                  <div className="absolute top-full left-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-10 w-44">
                    <button
                      onClick={() => { fileInputRef.current?.click(); }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                      Choose File
                    </button>
                    <button
                      onClick={() => { cameraInputRef.current?.click(); }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                      Take Photo
                    </button>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageSelect}
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="user"
                  className="hidden"
                  onChange={handleImageSelect}
                />
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900">{user.firstName} {user.lastName}</h2>
                <p className="text-sm text-gray-500">{user.email}</p>
                <span className="inline-block mt-2 px-2.5 py-0.5 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">
                  Workspace Admin
                </span>
                {isUploadingDP && <p className="text-xs text-blue-600 mt-1">Uploading...</p>}
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                Change Password
              </button>
              <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 bg-red-600 border border-red-600 text-white hover:bg-red-700 text-sm font-medium rounded-lg transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                Logout
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-gray-900">Personal Details</h3>
              <p className="text-sm text-gray-500">Your name, email address, and phone number used across Contact Management System.</p>
            </div>
            <div className="grid grid-cols-2 gap-y-6 gap-x-8">
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1">First Name</p>
                <p className="text-sm font-medium text-gray-900">{user.firstName}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1">Last Name</p>
                <p className="text-sm font-medium text-gray-900">{user.lastName}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1">Email Address</p>
                <p className="text-sm font-medium text-gray-900">{user.email}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1">Phone Number</p>
                <p className="text-sm font-medium text-gray-900">{user.phoneNumber}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
             <div className="mb-6">
              <h3 className="text-lg font-bold text-gray-900">Account Information</h3>
              <p className="text-sm text-gray-500">Workspace membership, plan status, and security metadata.</p>
            </div>
            <div className="grid grid-cols-3 gap-y-6 gap-x-8">
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1">Account ID</p>
                <p className="text-sm font-medium text-gray-900">USR-{user.id}XK2-0K</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1">Member Since</p>
                <p className="text-sm font-medium text-gray-900">{user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'January 14, 2025'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1">Account Status</p>
                <p className="text-sm font-medium text-green-600">Active <span className="text-gray-300 mx-1">|</span> Pro Plan</p>
              </div>
            </div>
          </div>

          {message.text && (
            <div className={`p-3 rounded-md text-sm ${message.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
              {message.text}
            </div>
          )}
        </div>
      </div>

      {/* Change Password Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Change Password</h3>
                <p className="text-sm text-gray-500 mt-1">Choose a strong password with at least 8 characters.</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <form onSubmit={handlePasswordChange} className="p-6 space-y-4">
              {message.text && (
                <div className={`p-3 rounded-md text-sm ${message.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                  {message.text}
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Current Password</label>
                <input type="password" required placeholder="Enter current password" value={passwordData.currentPassword} onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">New Password</label>
                <input type="password" required placeholder="Enter new password" value={passwordData.newPassword} onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm New Password</label>
                <input type="password" required placeholder="Re-enter new password" value={passwordData.confirmNewPassword} onChange={(e) => setPasswordData({...passwordData, confirmNewPassword: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                  {isSubmitting ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;