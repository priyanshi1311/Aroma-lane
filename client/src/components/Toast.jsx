import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearToast } from '../store/uiSlice';
import { BrandDiamond } from './BrandMark';

export default function Toast() {
  const toast = useSelector((s) => s.ui.toast);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => dispatch(clearToast()), 2600);
    return () => clearTimeout(t);
  }, [toast, dispatch]);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="toast-enter fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-3 border border-white/15 bg-[#0a0a0a] px-5 py-3 text-[11px] uppercase tracking-[0.2em] text-white shadow-2xl"
    >
      <BrandDiamond className="h-2 w-2 text-white" />
      <span>{toast}</span>
    </div>
  );
}
