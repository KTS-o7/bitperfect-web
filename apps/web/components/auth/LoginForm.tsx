// apps/web/components/auth/LoginForm.tsx
'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { login, signup } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const { error: authError } = isSignUp
        ? await signup(email, password, name || undefined)
        : await login(email, password);

      if (authError) {
        setError(authError);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {isSignUp && (
        <div className="space-y-2">
          <label htmlFor="name" className="block text-xs font-mono uppercase tracking-[0.2em] text-foreground/60">
            Name
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-foreground/10 bg-foreground/5 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors duration-200 focus:border-foreground/25 focus:bg-foreground/[0.08]"
            placeholder="Your name"
          />
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor="email" className="block text-xs font-mono uppercase tracking-[0.2em] text-foreground/60">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full rounded-lg border border-foreground/10 bg-foreground/5 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors duration-200 focus:border-foreground/25 focus:bg-foreground/[0.08]"
          placeholder="you@example.com"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="block text-xs font-mono uppercase tracking-[0.2em] text-foreground/60">
          Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full rounded-lg border border-foreground/10 bg-foreground/5 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors duration-200 focus:border-foreground/25 focus:bg-foreground/[0.08]"
          placeholder="••••••••"
        />
      </div>

      {error && (
        <div className="text-red-500/80 text-xs font-mono uppercase tracking-wider">{error}</div>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full px-4 py-3 bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50 transition-colors duration-200 text-xs font-mono uppercase tracking-[0.2em]"
      >
        {isLoading ? 'Loading...' : isSignUp ? 'Sign Up' : 'Login'}
      </button>

      <button
        type="button"
        onClick={() => setIsSignUp(!isSignUp)}
        className="w-full text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"
      >
        {isSignUp ? '← Already have an account' : "Don't have an account? Sign up →"}
      </button>
    </form>
  );
}
