import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Mail } from 'lucide-react';
import { toast } from 'sonner';
import logo from '@/assets/melodix-logo.svg';

function getAuthErrorMessage(message?: string) {
  const normalized = String(message || '').toLowerCase();

  if (normalized.includes('invalid login credentials')) {
    return 'Почта или пароль не совпадают. Проверьте данные и попробуйте ещё раз.';
  }

  if (normalized.includes('email not confirmed')) {
    return 'Подтвердите email через письмо и повторите вход.';
  }

  if (normalized.includes('user already registered')) {
    return 'Аккаунт с таким email уже существует. Попробуйте обычный вход.';
  }

  if (normalized.includes('provider') && normalized.includes('enabled')) {
    return 'Вход через Google пока не включён в Supabase. Используйте email или ссылку на почту.';
  }

  if (normalized.includes('password') && normalized.includes('least')) {
    return 'Пароль должен быть не короче 6 символов.';
  }

  if (normalized.includes('rate limit')) {
    return 'Слишком много попыток. Подождите немного и попробуйте снова.';
  }

  if (normalized.includes('signups not allowed') || normalized.includes('email signups are disabled')) {
    return 'Регистрация по паролю сейчас недоступна. Используйте вход по ссылке на email.';
  }

  return message || 'Ошибка авторизации';
}

export default function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isLogin, setIsLogin] = useState(searchParams.get('mode') !== 'signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [magicLoading, setMagicLoading] = useState(false);
  const navigate = useNavigate();
  const redirectBase = `${window.location.origin}${window.location.pathname}?auth-callback=1`;
  const currentMode = searchParams.get('mode');

  useEffect(() => {
    setIsLogin(currentMode !== 'signup');
  }, [currentMode]);

  const setMode = (nextIsLogin: boolean) => {
    setIsLogin(nextIsLogin);
    setSearchParams({ mode: nextIsLogin ? 'login' : 'signup' });
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success('Добро пожаловать!');
        navigate('/');
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirectBase },
        });
        if (error) throw error;
        setMode(true);
        toast.success(data.session ? 'Аккаунт создан, можно переходить в профиль.' : 'Аккаунт создан. Проверьте почту для подтверждения.');
        if (data.session) {
          navigate('/profile');
        }
      }
    } catch (err: any) {
      toast.error(getAuthErrorMessage(err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectBase,
      },
    });
    if (error) toast.error(getAuthErrorMessage(error.message));
    setLoading(false);
  };

  const handleMagicLink = async () => {
    if (!email.trim()) {
      toast.info('Введите email для входа по ссылке');
      return;
    }

    setMagicLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: redirectBase,
        shouldCreateUser: true,
      },
    });

    if (error) {
      toast.error(getAuthErrorMessage(error.message));
    } else {
      toast.success(isLogin ? 'Ссылка для входа отправлена на почту' : 'Ссылка для регистрации отправлена на почту');
    }
    setMagicLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <Button variant="ghost" className="gap-2 px-0 hover:bg-transparent hover:text-foreground" onClick={() => navigate('/')}>
          <ArrowLeft className="h-4 w-4" />
          Назад на главную
        </Button>

        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <div className="rounded-[1.75rem] bg-[linear-gradient(180deg,rgba(17,34,48,0.94),rgba(19,22,37,0.92))] p-2.5 shadow-[0_18px_40px_rgba(18,228,190,0.14)]">
            <img src={logo} alt="Melodix" className="w-16 h-16 object-contain" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Melodix</h1>
          <p className="text-muted-foreground">{isLogin ? 'Войдите в аккаунт' : 'Создайте аккаунт'}</p>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-card/70 p-1 backdrop-blur-sm shadow-[0_16px_34px_rgba(3,7,18,0.12)]">
          <button
            type="button"
            onClick={() => setMode(true)}
            className={`rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
              isLogin
                ? 'border border-white/10 bg-[linear-gradient(135deg,rgba(16,185,129,0.96),rgba(14,165,165,0.88),rgba(190,24,93,0.82))] text-white shadow-[0_14px_30px_rgba(16,185,129,0.16)]'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Войти
          </button>
          <button
            type="button"
            onClick={() => setMode(false)}
            className={`rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
              !isLogin
                ? 'border border-white/10 bg-[linear-gradient(135deg,rgba(16,185,129,0.96),rgba(14,165,165,0.88),rgba(190,24,93,0.82))] text-white shadow-[0_14px_30px_rgba(16,185,129,0.16)]'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Регистрация
          </button>
        </div>

        <div className="rounded-2xl bg-primary/5 px-4 py-3 shadow-[0_14px_30px_rgba(3,7,18,0.1)]">
          <p className="text-sm font-semibold text-foreground">
            {isLogin ? 'Быстрый вход без пароля' : 'Если регистрация не проходит'}
          </p>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
            {isLogin
              ? 'Введите email и используйте ссылку из письма, чтобы зайти без лишних шагов.'
              : 'Нажмите кнопку ниже, и платформа отправит ссылку на почту: после перехода аккаунт создастся автоматически.'}
          </p>
        </div>

        {/* Google */}
        <Button
          onClick={handleGoogleLogin}
          variant="outline"
          className="w-full h-12 text-foreground hover:bg-surface-hover"
          disabled={loading}
        >
          <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Продолжить через Google
        </Button>

        <div className="flex items-center gap-4">
          <div className="flex-1 h-px bg-border" />
          <span className="text-sm text-muted-foreground">или</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* Email form */}
        <form onSubmit={handleEmailAuth} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">Email</label>
            <Input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              className="h-12 bg-secondary border-border text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">Пароль</label>
            <Input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className="h-12 bg-secondary border-border text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <Button type="submit" variant="spotify" className="w-full h-12" disabled={loading}>
            {loading ? 'Загрузка...' : isLogin ? 'Войти' : 'Создать аккаунт'}
          </Button>
          <Button type="button" variant="outline" className="w-full h-12 gap-2" disabled={magicLoading} onClick={handleMagicLink}>
            <Mail className="h-4 w-4" />
            {magicLoading ? 'Отправка...' : isLogin ? 'Войти по ссылке на email' : 'Создать аккаунт по ссылке'}
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground">
          Если Google или парольный вход не срабатывает, используйте ссылку на email: это самый надёжный способ открыть аккаунт без лишних ошибок.
        </p>

        <p className="text-center text-sm text-muted-foreground">
          {isLogin ? 'Нет аккаунта?' : 'Уже есть аккаунт?'}{' '}
          <button onClick={() => setMode(!isLogin)} className="text-primary hover:underline font-medium">
            {isLogin ? 'Зарегистрироваться' : 'Войти'}
          </button>
        </p>
      </div>
    </div>
  );
}
