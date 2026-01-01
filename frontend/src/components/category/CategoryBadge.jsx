import { getContrastTextColor } from "../../utils";

const CategoryBadge = ({ category }) => {
  if (!category) return null;

  const backgroundColor = category.color || "var(--p)";
  const color = getContrastTextColor(backgroundColor);

  return (
    <span
      className="badge border-none text-xs font-semibold"
      style={{ backgroundColor, color }}
    >
      <span className="flex items-center gap-1">
        {category.emoji && <span className="text-base leading-none">{category.emoji}</span>}
        <span>{category.name}</span>
      </span>
    </span>
  );
};

export default CategoryBadge;



