'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ShieldCheck,
  Truck,
  BadgeCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Headphones,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  ShoppingBag,
  Zap,
  UserRound,
} from 'lucide-react';
import { apiFetch, User } from '@/lib/api';

const DEMO_ACCOUNTS = [
  {
    role: 'customer' as const,
    label: 'Khách hàng',
    name: 'Lê Minh Hoàng',
    email: 'hoang.le@gmail.com',
    password: 'customer123',
  },
  {
    role: 'admin' as const,
    label: 'Quản trị viên',
    name: 'Nguyễn Quản Trị',
    email: 'admin@danosql-shop.vn',
    password: 'admin123',
  },
];

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get('next');
  const isAdminNext = nextParam === 'admin';
  const isCustomerNext = nextParam === 'customer';
  const isRoleSwitched = searchParams.get('switched') === '1';

  const [email, setEmail] = useState(isAdminNext ? 'admin@danosql-shop.vn' : '');
  const [password, setPassword] = useState(isAdminNext ? 'admin123' : '');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAdminNext) {
      setEmail('admin@danosql-shop.vn');
      setPassword('admin123');
    } else if (isCustomerNext) {
      setEmail('');
      setPassword('');
    }
  }, [isAdminNext, isCustomerNext]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setLoading(true);
    try {
      const res = await apiFetch<{ user: User; token: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      window.localStorage.setItem('danosql_user', JSON.stringify(res.user));
      window.sessionStorage.removeItem('danosql_guest');

      if (res.user.role === 'admin') {
        router.replace('/admin');
      } else {
        router.replace('/');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Email hoặc mật khẩu không chính xác!');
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
      {/* Header nổi bật với nền tím Violet hiện đại và Logo ShopMini sắc nét */}
      <header className="relative bg-gradient-to-r from-[#4c1d95] via-[#7c3aed] to-[#9333ea] border-b border-violet-950/20 sticky top-0 z-20 shadow-lg shadow-violet-950/20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.18),transparent_60%)]" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 h-[72px] sm:h-20 flex items-center justify-between lg:grid lg:grid-cols-3 gap-2">
          {/* Trái: Hotline (hiển thị trên desktop) */}
          <div className="hidden lg:flex items-center">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-xs text-white border border-white/25 text-xs font-bold shadow-xs">
              <Headphones className="w-3.5 h-3.5 text-amber-300" />
              <span>Hotline: 1900 8888</span>
            </span>
          </div>

          {/* Giữa: Biểu tượng + Tên Web to, rõ, nổi bật */}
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

          {/* Phải: Nút Xem cửa hàng */}
          <div className="flex items-center justify-end gap-3 text-xs font-medium shrink-0">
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
          {/* Cột trái: Showcase thương hiệu chuyên nghiệp */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-5 sm:space-y-6 lg:pr-4 order-2 lg:order-1">
            <div className="space-y-3.5 sm:space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white text-[#7c3aed] border border-violet-200 text-xs font-bold shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-[#7c3aed] shrink-0" />
                Ưu đãi thành viên mới — Giảm ngay đến 15%
              </span>

              <h1 className="text-2xl sm:text-3xl xl:text-[34px] font-extrabold text-slate-900 leading-tight tracking-tight">
                Mua sắm công nghệ thông minh, đa dạng danh mục,{' '}
                <span className="text-[#7c3aed]">dễ dàng lựa chọn.</span>
              </h1>

              <p className="text-sm text-slate-600 leading-relaxed">
                Khám phá thế giới công nghệ với hệ thống phân loại sản phẩm đa danh mục thông minh. Dễ dàng tìm kiếm, lọc và lựa chọn Laptop, Điện thoại, Màn hình, Gaming Gear cùng nhiều phụ kiện công nghệ phù hợp với nhu cầu.
              </p>
            </div>

            {/* Thẻ ảnh minh họa sản phẩm công nghệ */}
            <div className="relative rounded-3xl overflow-hidden bg-white p-3 border border-violet-100 shadow-lg shadow-violet-950/5">
              <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-violet-50">
                <img
                  src="/images/login-tech-showcase.jpg"
                  alt="Sản phẩm công nghệ ShopMini: Laptop, Điện thoại, Màn hình và Gaming Gear"
                  className="w-full h-full object-cover object-center transition duration-500 hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/65 via-slate-900/10 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-end justify-between gap-2 text-white">
                  <div>
                    <p className="text-xs font-bold">Hệ sinh thái Công nghệ 2026</p>
                    <p className="text-[11px] text-violet-100">28+ Sản phẩm • 13 Danh mục Cha & Con</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white/20 backdrop-blur text-[11px] font-bold border border-white/30">
                    Chính hãng 100%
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

          {/* Cột phải: Card Form Đăng nhập sạch đẹp, tinh tế */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className="bg-white rounded-3xl p-6 sm:p-8 lg:p-9 border border-violet-100 shadow-xl shadow-violet-950/10">
              <div className="mb-6">
                {isAdminNext && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 text-[#6d28d9] border border-violet-200 text-xs font-bold mb-3">
                    <ShieldCheck className="w-3.5 h-3.5" /> Khu vực Quản trị viên
                  </span>
                )}
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  {isAdminNext ? 'Đăng nhập Quản trị' : 'Đăng nhập'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Nhập thông tin tài khoản của bạn để tiếp tục mua sắm.
                </p>
              </div>

              {isRoleSwitched && !error && !infoMessage && (
                <div className="mb-5 p-3.5 rounded-xl bg-violet-50 border border-violet-200 text-[#4c1d95] text-xs font-semibold">
                  Bạn vừa chuyển đổi vai trò giữa Quản trị viên và Khách hàng. Vui lòng đăng nhập lại bằng tài khoản{' '}
                  <strong>{isAdminNext ? 'Quản trị viên (Admin)' : 'Khách hàng'}</strong> để tiếp tục!
                </div>
              )}

              {infoMessage && !error && (
                <div className="mb-5 p-3.5 rounded-xl bg-violet-50 border border-violet-200 text-[#4c1d95] text-xs font-semibold">
                  {infoMessage}
                </div>
              )}

              {error && (
                <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="name@example.com"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50/70 border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-[#7c3aed] transition"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">
                      Mật khẩu
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setInfoMessage(
                          'Vui lòng liên hệ Hotline 1900 8888 để khôi phục mật khẩu hoặc chọn nhanh tài khoản dùng thử bên dưới.'
                        );
                      }}
                      className="text-xs font-semibold text-[#7c3aed] hover:underline"
                    >
                      Quên mật khẩu?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-11 py-3 rounded-xl bg-slate-50/70 border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-[#7c3aed] transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-300 text-[#7c3aed] focus:ring-[#7c3aed] accent-[#7c3aed]"
                  />
                  <span>Ghi nhớ đăng nhập trên thiết bị này</span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-bold text-sm transition shadow-md shadow-violet-900/20 flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <span>{loading ? 'Đang đăng nhập...' : 'Đăng nhập'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <p className="text-center text-xs text-slate-500 mt-5">
                Bạn chưa có tài khoản?{' '}
                <Link href="/register" className="text-[#7c3aed] font-bold hover:underline">
                  Đăng ký ngay
                </Link>
              </p>

              {/* Tài khoản dùng thử nhanh theo đúng cấu hình demo của dự án */}
              <div className="mt-6 pt-5 border-t border-slate-100">
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-center mb-3">
                  Tài khoản dùng thử nhanh
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {DEMO_ACCOUNTS.map((acc) => {
                    const isSelected = email === acc.email;
                    const Icon = acc.role === 'admin' ? ShieldCheck : UserRound;
                    return (
                      <button
                        key={acc.role}
                        type="button"
                        onClick={() => {
                          setEmail(acc.email);
                          setPassword(acc.password);
                          setError('');
                          setInfoMessage('');
                        }}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition ${
                          isSelected
                            ? 'bg-violet-50 border-[#7c3aed] ring-2 ring-violet-100 text-[#4c1d95]'
                            : 'bg-slate-50/70 hover:bg-violet-50/60 border-slate-200/80 hover:border-violet-300 text-slate-700'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition ${
                            isSelected
                              ? 'bg-[#7c3aed] text-white shadow-sm'
                              : 'bg-white text-[#7c3aed] border border-violet-100'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="block text-xs font-bold leading-tight truncate">
                            {acc.label}
                          </span>
                          <span className="block text-[11px] text-slate-500 truncate mt-0.5">
                            {acc.email}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer chuẩn web thương mại điện tử */}
      <footer className="bg-[#ede9fe]/70 border-t border-violet-200/80 py-4 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600 text-center sm:text-left">
          <p className="font-medium">© 2026 ShopMini. Bảo lưu mọi quyền.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <span>Chính sách bảo mật</span>
            <span className="hidden sm:inline">•</span>
            <span>Điều khoản dịch vụ</span>
            <span className="hidden sm:inline">•</span>
            <span>Hỗ trợ khách hàng</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f6f5fa] flex items-center justify-center text-[#7c3aed] text-sm font-semibold">
          Đang tải...
        </div>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
