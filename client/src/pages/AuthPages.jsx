import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { login, register } from '../store/authSlice';
import { mergeCart, fetchCart } from '../store/cartSlice';
import Seo from '../components/Seo';
import { Button, Input } from '../components/ui';

export function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await dispatch(login(form)).unwrap();
      await dispatch(mergeCart());
      await dispatch(fetchCart());
      navigate(params.get('next') || '/account');
    } catch {
      setError('Invalid email or password.');
    }
  }

  return (
    <div className="container-pad flex min-h-[70vh] items-center justify-center py-16">
      <div className="fade-up w-full max-w-md border border-[#0a0a0a] bg-white p-8 sm:p-10">
        <Seo title="Login" />
        <img src="/logo.png" alt="AROMA LANE" className="mx-auto mb-5 h-14 w-14 object-contain" />
        <h1 className="text-center font-display text-4xl font-normal text-[#0a0a0a]">Welcome Back</h1>
        <p className="mt-1 text-center text-[10px] uppercase tracking-[0.26em] text-[#666661]">
          Sign in to your account
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <Input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input required type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          {error && <p className="text-xs text-rose-800">{error}</p>}
          <Button type="submit" className="w-full py-3.5">Sign In →</Button>
        </form>

        <p className="mt-6 text-center text-xs text-[#666661]">
          New to AROMA LANE?{' '}
          <Link to="/account/register" className="font-medium text-[#0a0a0a] underline underline-offset-4">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await dispatch(register(form)).unwrap();
      await dispatch(mergeCart());
      navigate('/account');
    } catch (err) {
      setError(err.message || 'Could not create account.');
    }
  }

  return (
    <div className="container-pad flex min-h-[70vh] items-center justify-center py-16">
      <div className="fade-up w-full max-w-md border border-[#0a0a0a] bg-white p-8 sm:p-10">
        <Seo title="Register" />
        <img src="/logo.png" alt="AROMA LANE" className="mx-auto mb-5 h-14 w-14 object-contain" />
        <h1 className="text-center font-display text-4xl font-normal text-[#0a0a0a]">Create Account</h1>
        <p className="mt-1 text-center text-[10px] uppercase tracking-[0.26em] text-[#666661]">
          Join AROMA LANE
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <Input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input required type="email" placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input placeholder="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input required type="password" placeholder="Password (min 8 chars)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          {error && <p className="text-xs text-rose-800">{error}</p>}
          <Button type="submit" className="w-full py-3.5">Register →</Button>
        </form>

        <p className="mt-6 text-center text-xs text-[#666661]">
          Already registered?{' '}
          <Link to="/account/login" className="font-medium text-[#0a0a0a] underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
