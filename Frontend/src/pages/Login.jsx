import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../services/api';
import loginImage from '../assets/login-illustration.png';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // Double submit block karne ke liye
  const navigate = useNavigate();

  const handleChange = (e) => {
    // Jab user type kare to purana error hata dein
    if (error) setError('');
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Agar pehle se loading hai to dobara submit na ho
    if (isLoading) return; 

    setIsLoading(true);
    setError('');

    try {
      const response = await loginUser(formData);
      
      // Remember Me logic
      if (rememberMe) {
        localStorage.setItem('token', response.data.token);
      } else {
        sessionStorage.setItem('token', response.data.token);
      }
      
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Try again.');
    } finally {
      setIsLoading(false); // Request khatam hone par button wapas chalu karein
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#F8F9FA]">
      {/* Left Side - Form */}
      <div className="w-full md:w-[50%] bg-white flex flex-col justify-between px-8 md:px-24 py-8 shadow-xl z-10">
        
        {/* Header/Logo */}
        <div className="flex items-center gap-2 mt-4">
          <div className="bg-blue-600 text-white p-1.5 rounded-md">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"></path></svg>
          </div>
          <span className="font-bold text-gray-900">Contact Management System</span>
        </div>

        {/* Form Content */}
        <div className="max-w-[400px] w-full mx-auto my-auto">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h2>
          <p className="text-gray-500 mb-8 text-sm">Sign in to access your workspace, manage contacts, and keep your directory up to date.</p>

          {error && <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4 text-sm">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email or Phone Number</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                </div>
                <input 
                  type="text" name="email" placeholder="name@company.com or +1 (415) 000-0000" 
                  onChange={handleChange} required disabled={isLoading}
                  className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm disabled:bg-gray-100 disabled:cursor-not-allowed" 
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                </div>
                <input 
                  type={showPassword ? "text" : "password"} name="password" placeholder="Enter your password" 
                  onChange={handleChange} required disabled={isLoading}
                  className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm disabled:bg-gray-100 disabled:cursor-not-allowed" 
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600" aria-label={showPassword ? "Hide password" : "Show password"}>
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                </button>
              </div>
            </div>

            <div className="flex items-center text-sm mt-2">
              <label className="flex items-center text-gray-600 cursor-pointer">
                <input 
                  type="checkbox" 
                  className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500" 
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={isLoading}
                />
                Remember Me
              </label>
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className={`w-full text-white font-medium py-2.5 rounded-lg transition-colors mt-2 flex justify-center items-center ${isLoading ? 'bg-blue-400 cursor-not-allowed' : 'bg-[#1A56DB] hover:bg-blue-700'}`}
            >
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            New to Contact Management System? <Link to="/register" className="text-blue-600 font-semibold hover:underline">Create an Account</Link>
          </p>
        </div>

        {/* Footer */}
        <div className="flex justify-between text-xs text-gray-400 mt-4 max-w-[400px] w-full mx-auto">
          <span>© 2026 Contact Management System Inc.</span>
        </div>
      </div>

      {/* Right Side - Image/Branding */}
      <div className="hidden md:flex w-[50%] bg-[#F0F4FF] flex-col justify-center items-center p-12 relative overflow-hidden">
        <div className="max-w-md w-full z-10">
          <div className="w-full h-[300px] bg-blue-100 rounded-2xl border-4 border-white shadow-lg mb-8 relative overflow-hidden flex items-center justify-center">
            <img src={loginImage} alt="Illustration" className="w-full h-full object-contain" />
          </div>
          
          <div className="flex items-center gap-2 text-blue-600 text-sm font-semibold mb-3 bg-blue-50 w-fit px-3 py-1 rounded-full">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"></path></svg>
            Unified Team Directory
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3">Every relationship, organized in one clean workspace.</h3>
          <p className="text-gray-600 text-sm leading-relaxed">Search across work and personal contacts, manage multiple emails and phone numbers, and keep your team aligned without spreadsheet clutter.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;