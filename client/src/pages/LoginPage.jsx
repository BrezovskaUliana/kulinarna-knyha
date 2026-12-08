import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '@cookbook/shared';
import AuthLayout from '../components/auth/AuthLayout.jsx';
import FormAlert from '../components/auth/FormAlert.jsx';
import PasswordField from '../components/auth/PasswordField.jsx';
import { showServerError } from '../components/auth/serverErrors.js';
import Button from '../components/ui/Button.jsx';
import TextField from '../components/ui/TextField.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

const DEFAULT_VALUES = { email: '', password: '' };

// Вхід: пошта й пароль перевіряє та сама схема, що й сервер (loginSchema зі shared).
// Помилки показуються після першого надсилання, а далі оновлюються під час введення.
// Після входу AuthLayout переводить користувача на адресу з ?next (або на головну)
export default function LoginPage() {
  useDocumentTitle('Вхід');
  const titleId = useId();
  const { login } = useAuth();
  const toast = useToast();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: DEFAULT_VALUES,
  });

  // values — уже перевірені схемою дані: пошта без пробілів по краях і в нижньому регістрі
  async function onSubmit(values) {
    try {
      const user = await login(values);
      toast.success(`З поверненням, ${user.name}!`);
    } catch (error) {
      showServerError(error, setError, Object.keys(DEFAULT_VALUES));
    }
  }

  return (
    <AuthLayout
      variant="login"
      titleId={titleId}
      title="Вхід"
      note="радо бачимо знову!"
      intro="Увійдіть, щоб зберігати улюблені рецепти, ставити оцінки й ділитися власними стравами."
    >
      <form noValidate aria-labelledby={titleId} onSubmit={handleSubmit(onSubmit)} className="mt-7">
        <div className="flex flex-col gap-5">
          <TextField
            label="Електронна пошта"
            type="email"
            autoComplete="email"
            placeholder="olena@example.com"
            required
            error={errors.email?.message}
            {...register('email')}
          />
          <PasswordField
            label="Пароль"
            autoComplete="current-password"
            required
            error={errors.password?.message}
            {...register('password')}
          />
        </div>

        <FormAlert message={errors.root?.server?.message} />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          iconAfter="arrow"
          loading={isSubmitting}
          className="mt-6 w-full"
        >
          Увійти
        </Button>
      </form>
    </AuthLayout>
  );
}
