import { Link } from "react-router-dom";

const CategorySelect = ({
  label = "Category",
  value,
  onChange,
  categories = [],
  isLoading = false,
  includeNoneOption = true,
  noneLabel = "No category",
  noneValue = "",
  includeAllOption = false,
  allLabel = "All categories",
  allValue = "__all__",
  showManageLink = false,
}) => {
  return (
    <div className="form-control w-full">
      <label className="label justify-between">
        <span className="label-text">{label}</span>
        {showManageLink && (
          <Link to="/categories" className="link link-primary text-sm">
            Manage categories
          </Link>
        )}
      </label>
      <select
        className="select select-bordered"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={isLoading}
      >
        {includeAllOption && (
          <option value={allValue}>{allLabel}</option>
        )}
        {includeNoneOption && (
          <option value={noneValue}>{noneLabel}</option>
        )}
        {categories.map((category) => (
          <option key={category._id} value={category._id}>
            {category.emoji ? `${category.emoji} ${category.name}` : category.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default CategorySelect;




