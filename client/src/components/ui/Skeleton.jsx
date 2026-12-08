// Заглушка на місці вмісту, що ще завантажується: білий блок з блідими смужками, що біжать.
// Розмір, заокруглення й рамку задає className
export default function Skeleton({ className = '' }) {
  return <div aria-hidden="true" className={`skeleton ${className}`} />;
}
