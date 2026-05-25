/* eslint-disable no-unused-vars */
import { ProfileTabs } from './ProfilesSelector';

export function GiftSteps({
  selectedBudget,
  onSelectBudget,
  selectedTier,
  onSelectTier,
  profileContent,
  results,
}) {
  return (
    <section className="nw-steps-layout">
      <div className="nw-filters-grid-layout">
        <section className="nw-filters-block nw-filters-block--step1">
          <section className="nw-step nw-filters-step">
            <header className="nw-filters-block__header nw-step__header">
              <span className="nw-filters-block__eyebrow nw-step__badge">Paso 1: Rangos de precio</span>
              <h2 className="nw-step__title">💸 ¿Cuánto quieres gastar?</h2>
            </header>

            <div className="nw-budget-buttons-grid">
              <button type="button" onClick={() => onSelectBudget('all')} className={`nw-filter-card nw-budget-btn-all ${selectedBudget === 'all' ? 'nw-filter-card--active' : ''}`}>
                <span className="nw-filter-card__label">Todos</span>
              </button>

              <button type="button" onClick={() => onSelectBudget('low')} className={selectedBudget === 'low' ? 'nw-filter-card nw-filter-card--active' : 'nw-filter-card'}>
                <span className="nw-filter-card__label">Hasta 15 €</span>
                <span className="nw-filter-card__hint">Detalle con encanto</span>
              </button>

              <button type="button" onClick={() => onSelectBudget('mid')} className={selectedBudget === 'mid' ? 'nw-filter-card nw-filter-card--active' : 'nw-filter-card'}>
                <span className="nw-filter-card__label">15–35 €</span>
                <span className="nw-filter-card__hint">Quedas muy bien</span>
              </button>

              <button type="button" onClick={() => onSelectBudget('high')} className={selectedBudget === 'high' ? 'nw-filter-card nw-filter-card--active' : 'nw-filter-card'}>
                <span className="nw-filter-card__label">35–70 €</span>
                <span className="nw-filter-card__hint">Regalo potente</span>
              </button>

              <button type="button" onClick={() => onSelectBudget('wow')} className={selectedBudget === 'wow' ? 'nw-filter-card nw-filter-card--active' : 'nw-filter-card'}>
                <span className="nw-filter-card__label">70–150 €</span>
                <span className="nw-filter-card__hint">El que se recuerda</span>
              </button>
            </div>
          </section>
        </section>

        <section className="nw-filters-block nw-filters-block--step2">
          <section className="nw-step nw-filters-step">
            <header className="nw-filters-block__header nw-step__header">
              <span className="nw-filters-block__eyebrow nw-step__badge">Paso 2: Perfiles y ocasiones</span>
              <h2 className="nw-step__title">🎯 ¿Para quién es el regalo?</h2>
            </header>
            <ProfileTabs selectedTier={selectedTier} onSelectTier={onSelectTier} />
          </section>
        </section>
      </div>

      <section className="nw-filters-block nw-filters-block--profiles">
        {profileContent}
      </section>

      {results}
    </section>
  );
}
