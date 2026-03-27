import React, { useState, useContext } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';

export default function Register() {
  const { register } = useContext(AuthContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  async function handleRegister(e) {
    e.preventDefault();
    try {
      await register(name, email, password);
      alert('Registration successful! Please login.');
      navigate('/login', { state: { from } });
    } catch (err) {
      alert('Registration failed. Email might already exist.');
    }
  }

  return (
    <div className="min-h-screen bg-light-grey flex flex-col justify-center px-4 sm:px-6 lg:px-8 font-sans pb-20 pt-10">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="sm:mx-auto sm:w-full sm:max-w-md w-full"
      >
        <div className="bg-white py-10 px-8 shadow-2xl rounded-2xl sm:px-10 border border-mid-grey">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-extrabold text-dark tracking-tight">Create an Account</h2>
            <p className="text-sm text-text-muted mt-2">Join TravelGo to book tickets instantly</p>
          </div>

          <form className="space-y-6" onSubmit={handleRegister}>
            <div>
              <label className="block text-sm font-semibold text-dark mb-1.5">Full Name</label>
              <input 
                type="text" 
                required 
                className="input-field" 
                placeholder="John Doe"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-dark mb-1.5">Email address</label>
              <input 
                type="email" 
                required 
                className="input-field" 
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-dark mb-1.5">Password</label>
              <input 
                type="password" 
                required 
                className="input-field" 
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="w-full btn-primary py-3 text-base">
              Create Account
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-text-muted flex justify-center gap-1">
            Already have an account? 
            <Link to="/login" state={{ from }} className="font-bold text-primary hover:text-red-700 transition">
              Sign in instead
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}