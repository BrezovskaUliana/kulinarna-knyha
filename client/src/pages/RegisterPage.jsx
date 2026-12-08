import { useId } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from '@cookbook/shared';
import AuthLayout from '../components/auth/AuthLayout.jsx';
import FormAlert from '../components/auth/FormAlert.jsx';
import PasswordField from '../components/auth/PasswordField.jsx';
import PasswordRules from '../components/auth/PasswordRules.jsx';
import { showServerError } from '../components/auth/serverErrors.js';
import Button from '../components/ui/Button.jsx';
import TextField from '../components/ui/TextField.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

const DEFAULT_VALUES = { name: '', email: '', password: '' };

// Реєстрація: ім'я, пошту й пароль перевіряє та сама схема, що й на сервері (registerSchema зі shared).
// Під паролем — живий список вимог. Помилки з’являються після першого надсилання й далі оновлюються.
// Після реєстрації сервер відкриває сесію, і AuthLayout веде на адресу з ?next (або на головну)
export default function RegisterPage() {
  useDocumentTitle('Реєстрація');
  const titleId = useId();
  const rulesId = useId();
  // register з useAuth — запит на реєстрацію; ім'я register уже зайняте react-hook-form
  const { register: createAccount } = useAuth();
  const toast = useToast();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: DEFAULT_VALUES,
  });
  const password = useWatch({ control, name: 'password' });

  async function onSubmit(values) {
    try {
      const user = await createAccount(values);
      toast.success(`Акаунт створено. Вітаємо, ${user.name}!`);
    } catch (error) {
      showServerError(error, setError, Object.keys(DEFAULT_VALUES));
    }
  }

  return (
    <AuthLayout
      variant="register"
      titleId={titleId}
      title="Реєстрація"
      note="ласкаво просимо на кухню!"
      intro="Створіть акаунт — і зберігайте улюблені рецепти, оцінюйте страви та додавайте власні."
    >
      <form noValidate aria-labelledby={titleId} onSubmit={handleSubmit(onSubmit)} className="mt-7">
        <div className="flex flex-col gap-5">
          <TextField
            label="Ім’я"
            autoComplete="name"
            placeholder="Олена"
            hint="Його побачать біля ваших рецептів"
            required
            error={errors.name?.message}
            {...register('name')}
          />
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
            autoComplete="new-password"
            required
            describedBy={rulesId}
            error={errors.password?.message}
            {...register('password')}
          >
            <PasswordRules id={rulesId} value={password} />
          </PasswordField>
        </div>

        <FormAlert message={errors.root?.server?.message} />

        <Button
          type="submit"
          variant="accent"
          size="lg"
          iconAfter="arrow"
          loading={isSubmitting}
          className="mt-6 w-full"
        >
          Створити акаунт
        </Button>
      </form>
    </AuthLayout>
  );
}
