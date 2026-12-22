import { useBranding } from '../context/BrandingContext';

const DojoBrand = ({ imageClass = 'h-8 w-8', textClass = '' }) => {
  const { name, logoDataUrl } = useBranding();

  return (
    <span className="inline-flex items-center gap-2">
      {logoDataUrl ? (
        <img src={logoDataUrl} alt={name} className={`${imageClass} object-contain`} />
      ) : (
        <span aria-hidden="true">🥋</span>
      )}
      <span className={textClass}>{name}</span>
    </span>
  );
};

export default DojoBrand;
