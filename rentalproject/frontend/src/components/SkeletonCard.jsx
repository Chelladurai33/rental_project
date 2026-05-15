export default function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton-card__img"></div>
      <div className="skeleton-card__body">
        <div className="skeleton-card__line"></div>
        <div className="skeleton-card__line"></div>
        <div className="skeleton-card__line skeleton-card__line--short"></div>
      </div>
    </div>
  );
}