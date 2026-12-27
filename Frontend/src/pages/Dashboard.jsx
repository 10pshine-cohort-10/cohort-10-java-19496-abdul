import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    try {
      localStorage.removeItem('token');
      sessionStorage.removeItem('token');
    } catch (error) {
      console.error("Failed to access storage during logout:", error);
    }
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8 flex flex-col items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Welcome to Dashboard!</h2>
        <p className="text-gray-600 mb-6">You are logged in securely.</p>
        <div className="flex justify-center gap-4">
          <button onClick={() => navigate('/profile')} className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-6 rounded transition-colors">
            View Profile
          </button>
          <button onClick={handleLogout} className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-6 rounded transition-colors">
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
