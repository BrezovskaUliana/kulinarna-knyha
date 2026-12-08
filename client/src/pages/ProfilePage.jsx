import { Sparkle } from '../components/decor/Doodles.jsx';
import Icon from '../components/icons/Icon.jsx';
import MyRatingsSection from '../components/profile/MyRatingsSection.jsx';
import MyRecipesSection from '../components/profile/MyRecipesSection.jsx';
import ProfileCard from '../components/profile/ProfileCard.jsx';
import ProfileStats from '../components/profile/ProfileStats.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../hooks/useAuth.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getMyRatings, getMyRecipes } from '../services/users.js';

// Функції запитів поза компонентом: вони стабільні, тож useAsync виконує кожен запит один раз
const loadMyRecipes = (signal) => getMyRecipes({ signal });
const loadMyRatings = (signal) => getMyRatings({ signal });

// Особистий кабінет. Два незалежні запити — мої рецепти й мої оцінки — ідуть паралельно,
// і кожен розділ сам показує своє завантаження чи помилку. Дані користувача вже є в AuthContext
// (сторінку відкриває лише ProtectedRoute після входу)
export default function ProfilePage() {
  useDocumentTitle('Профіль');
  const { user } = useAuth();
  const myRecipes = useAsync(loadMyRecipes);
  const myRatings = useAsync(loadMyRatings);

  return (
    <>
      {/* Перший екран: рожеве тло в клітинку заходить під липку шапку, як на головній.
          Ліворуч картка користувача, праворуч плитки статистики; до 1000 px — одна під одною */}
      <section
        aria-labelledby="profile-title"
        className="relative isolate -mt-(--header-h) overflow-x-clip border-b-3 border-ink bg-grid-pink pt-(--header-h)"
      >
        <div className="page-container grid items-center gap-x-[clamp(40px,5vw,80px)] gap-y-14 pt-[clamp(30px,3.6vw,48px)] pb-[clamp(52px,6vw,84px)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <ProfileCard user={user} titleId="profile-title" />

          <div className="relative">
            <p id="profile-stats-title" className="eyebrow">
              <Icon
                name="sparkle"
                className="size-[18px] shrink-0 fill-lemon stroke-ink stroke-[1.5px]"
              />
              Моя кухня в цифрах
            </p>
            <ProfileStats
              recipes={myRecipes}
              ratings={myRatings}
              labelledBy="profile-stats-title"
              className="mt-7"
            />
            <p className="mt-8 flex items-center gap-2 font-hand text-[clamp(1.3rem,1.8vw,1.55rem)] leading-[1.1] font-bold">
              <Sparkle tone="white" className="size-5 shrink-0" />
              рецепт потрапить у каталог, щойно його схвалить модератор
            </p>
            <Sparkle
              tone="lemon"
              className="absolute -top-4 right-[4%] size-10 [animation-delay:-0.6s] max-sm:size-8"
            />
          </div>
        </div>
      </section>

      <MyRecipesSection
        recipes={myRecipes.data ?? []}
        loading={myRecipes.loading}
        error={myRecipes.error}
        onRetry={myRecipes.reload}
      />
      <MyRatingsSection
        ratings={myRatings.data ?? []}
        loading={myRatings.loading}
        error={myRatings.error}
        onRetry={myRatings.reload}
      />
    </>
  );
}
