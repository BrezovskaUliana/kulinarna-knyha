import RecipeGrid from '../recipe/RecipeGrid.jsx';
import SectionHeader from '../ui/SectionHeader.jsx';
import { pluralize } from '../../utils/format.js';
import MatchDetails from './MatchDetails.jsx';

function sectionNote(loading, count) {
  if (loading) return 'перебираємо рецепти…';
  const dishes = `${count} ${pluralize(count, ['страва', 'страви', 'страв'])}`;
  return count > 1 ? `${dishes}, від найкращого збігу` : dishes;
}

// Розділ «Усі страви під твій набір» на папері в клітинку: поки триває підбір — заглушки
// карток, потім усі збіги в порядку сервера, найкращі першими. Сторінка показує розділ лише
// тоді: порожній набір, «нічого не знайшлося» й помилка живуть під карткою керування
export default function CookResults({ loading, results }) {
  return (
    <section aria-labelledby="matches-title" className="py-[clamp(56px,7vw,100px)]">
      <div className="page-container">
        <SectionHeader
          number={2}
          numberTone="lime"
          title="Усі страви"
          highlight="під твій набір"
          squiggleTone="sky"
          note={sectionNote(loading, results.length)}
          id="matches-title"
        />
        {loading ? (
          <RecipeGrid loading skeletonCount={4} />
        ) : (
          // Картка під номером index показує збіг того самого рецепта: порядок спільний
          <RecipeGrid
            recipes={results.map((result) => result.recipe)}
            renderExtra={(recipe, index) => <MatchDetails match={results[index]} />}
          />
        )}
      </div>
    </section>
  );
}
