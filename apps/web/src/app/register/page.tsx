'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Truck,
  BadgeCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  User as UserIcon,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Headphones,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import { apiFetch, User } from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự!');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu nhập lại không khớp!');
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch<{ message: string; user: User; token: string }>(
        '/api/auth/register',
        {
          method: 'POST',
          body: JSON.stringify({
            full_name: fullName,
            email,
            password,
          }),
        }
      );

      window.localStorage.setItem('danosql_user', JSON.stringify(res.user));
      window.sessionStorage.removeItem('danosql_guest');
      router.push('/');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Đăng ký tài khoản thất bại!');
    } finally {
      setLoading(false);
    }
  };

  const handleContinueAsGuest = () => {
    window.sessionStorage.setItem('danosql_guest', '1');
    router.push('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f5fa] overflow-x-hidden">
      {/* Header nổi bật đồng bộ với nền tím Violet hiện đại và Logo ShopMini sắc nét */}
      <header className="relative bg-gradient-to-r from-[#4c1d95] via-[#7c3aed] to-[#9333ea] border-b border-violet-950/20 sticky top-0 z-20 shadow-lg shadow-violet-950/20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.18),transparent_60%)]" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 h-[72px] sm:h-20 flex items-center justify-between lg:grid lg:grid-cols-3 gap-2">
          <div className="hidden lg:flex items-center">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-xs text-white border border-white/25 text-xs font-bold shadow-xs">
              <Headphones className="w-3.5 h-3.5 text-amber-300" />
              <span>Hotline: 1900 8888</span>
            </span>
          </div>

          <div className="flex lg:justify-center min-w-0">
            <button
              type="button"
              onClick={handleContinueAsGuest}
              className="flex items-center gap-3 sm:gap-3.5 group min-w-0 px-2.5 py-1.5 rounded-2xl hover:bg-white/10 transition"
            >
              <div className="relative w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-2xl bg-gradient-to-br from-white via-white to-violet-50 text-[#7c3aed] flex items-center justify-center shadow-lg shadow-violet-950/25 ring-2 ring-white/40 group-hover:scale-105 transition">
                <Zap className="w-5 h-5 sm:w-6 sm:h-6 fill-[#7c3aed] text-[#7c3aed]" />
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-amber-400 border-2 border-[#7c3aed] shadow-xs" />
              </div>
              <div className="text-left min-w-0">
                <span className="font-black text-xl sm:text-2xl lg:text-[28px] tracking-tight text-white block leading-none truncate drop-shadow-xs">
                  Shop<span className="text-amber-300">Mini</span>
                </span>
                <span className="text-[9px] sm:text-[11px] text-violet-100 font-extrabold tracking-[0.14em] sm:tracking-[0.16em] uppercase block mt-1 truncate">
                  Siêu thị công nghệ đa danh mục
                </span>
              </div>
            </button>
          </div>

          <div className="flex items-center justify-end gap-2 text-xs font-medium shrink-0">
            <Link
              href="/login"
              className="hidden sm:inline-flex px-3.5 py-2 rounded-full bg-white/15 text-white border border-white/30 font-bold hover:bg-white/25 transition whitespace-nowrap"
            >
              Đăng nhập
            </Link>
            <button
              type="button"
              onClick={handleContinueAsGuest}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full bg-white text-[#6d28d9] font-extrabold shadow-md shadow-violet-950/20 hover:bg-violet-50 transition whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
              <span>Xem cửa hàng</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Content */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-6 sm:py-10 lg:py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Cột trái: Showcase thương hiệu */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-5 sm:space-y-6 lg:pr-4 order-2 lg:order-1">
            <div className="space-y-3.5 sm:space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white text-[#7c3aed] border border-violet-200 text-xs font-bold shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-[#7c3aed] shrink-0" />
                Đăng ký miễn phí — Nhận đặc quyền thành viên
              </span>

              <h1 className="text-2xl sm:text-3xl xl:text-[34px] font-extrabold text-slate-900 leading-tight tracking-tight">
                Trải nghiệm mua sắm{' '}
                <span className="text-[#7c3aed]">nhanh hơn & tiện lợi hơn.</span>
              </h1>

              <p className="text-sm text-slate-600 leading-relaxed">
                Tạo tài khoản ShopMini để lưu lịch sử đơn hàng, theo dõi lộ trình giao hàng theo thời gian thực và gửi đánh giá sản phẩm trong vòng 30 ngày.
              </p>
            </div>

            <div className="relative rounded-3xl overflow-hidden bg-white p-3 border border-violet-100 shadow-lg shadow-violet-950/5">
              <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-violet-50">
                <img
                  src="/images/login-tech-showcase.jpg"
                  alt="Sản phẩm công nghệ ShopMini"
                  className="w-full h-full object-cover object-center transition duration-500 hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/65 via-slate-900/10 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-end justify-between gap-2 text-white">
                  <div>
                    <p className="text-xs font-bold">Đặc quyền Thành viên ShopMini</p>
                    <p className="text-[11px] text-violet-100">Theo dõi đơn hàng & Flash Sale sớm</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white/20 backdrop-blur text-[11px] font-bold border border-white/30">
                    Miễn phí 100%
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-3">
                <div className="p-2 sm:p-2.5 rounded-xl bg-violet-50/70 border border-violet-100 flex items-center gap-1.5 sm:gap-2">
                  <Truck className="w-4 h-4 text-[#7c3aed] shrink-0" />
                  <span className="text-[11px] font-semibold text-slate-700 leading-tight">
                    Giao nhanh 2 giờ
                  </span>
                </div>
                <div className="p-2 sm:p-2.5 rounded-xl bg-violet-50/70 border border-violet-100 flex items-center gap-1.5 sm:gap-2">
                  <BadgeCheck className="w-4 h-4 text-[#7c3aed] shrink-0" />
                  <span className="text-[11px] font-semibold text-slate-700 leading-tight">
                    Bảo hành 24T
                  </span>
                </div>
                <div className="p-2 sm:p-2.5 rounded-xl bg-violet-50/70 border border-violet-100 flex items-center gap-1.5 sm:gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#7c3aed] shrink-0" />
                  <span className="text-[11px] font-semibold text-slate-700 leading-tight">
                    Đổi trả 30 ngày
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Cột phải: Card Form Đăng ký */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className="bg-white rounded-3xl p-7 sm:p-9 border border-violet-100 shadow-xl shadow-violet-950/10">
              <div className="mb-6">
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  Tạo tài khoản mới
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Điền thông tin bên dưới để trở thành thành viên của ShopMini.
                </p>
              </div>

              {error && (
                <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Họ và tên <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="VD: Nguyễn Minh Anh"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50/70 border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-[#7c3aed] transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50/70 border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-[#7c3aed] transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Mật khẩu (≥ 6 ký tự) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-10 py-3 rounded-xl bg-slate-50/70 border border-slate-200 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-[#7c3aed] transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nhập lại mật khẩu <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-3 py-3 rounded-xl bg-slate-50/70 border border-slate-200 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-[#7c3aed] transition"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-bold text-sm transition shadow-md shadow-violet-900/20 flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <span>{loading ? 'Đang tạo tài khoản...' : 'Đăng ký tài khoản'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <p className="text-center text-xs text-slate-500 mt-5">
                Đã có tài khoản?{' '}
                <Link href="/login" className="text-[#7c3aed] font-bold hover:underline">
                  Đăng nhập ngay
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer chuẩn web thương mại điện tử */}
      <footer className="bg-[#ede9fe]/70 border-t border-violet-200/80 py-4 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600">
          <p className="font-medium">© 2026 ShopMini. Bảo lưu mọi quyền.</p>
          <div className="flex items-center gap-4">
            <span>Chính sách bảo mật</span>
            <span>•</span>
            <span>Điều khoản dịch vụ</span>
            <span>•</span>
            <span>Hỗ trợ khách hàng</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
