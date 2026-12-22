import { useState } from "react";
import { useAuthContext } from "../context/AuthContext";
import api from "../services/api";
import { getApiErrorMessage } from "../utils/errors";

interface RegisterProps {
    onSwitchToLogin: () => void;
}

export const Register = ({ onSwitchToLogin }: RegisterProps) => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [password2, setPassword2] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuthContext();

    const handleSubmit = async (e: React.SubmitEvent) => {
        e.preventDefault();
        setError('');

        if (password != password2) {
            setError('Passwords do not match');
            return;
        }

        try {
            await api.post('/api/register/', {username, email, password, password2});
            await login(username, password);
        } catch (error) {
            const errorMessage = getApiErrorMessage(error, 'Registration failed');
            setError(errorMessage);
        }
    }

    return (
        <div className="login-container">
          <form className="login-form" onSubmit={handleSubmit}>
            <h2>Create Account</h2>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <input
              type="email"
              placeholder="Email (optional)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Confirm Password"
              value={password2}
              onChange={(e) => setPassword2(e.target.value)}
              required
            />
            {error && <p className="error-message">{error}</p>}
            <button type="submit">Sign Up</button>
            <p style={{ textAlign: 'center', margin: 0, fontSize: '0.875rem' }}>
              <a
                href="/login"
                onClick={(e) => {
                  e.preventDefault();
                  onSwitchToLogin();
                }}
              >
                Already have an account? Log in
              </a>
            </p>
          </form>
        </div>
      );
}