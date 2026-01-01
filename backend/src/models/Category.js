import mongoose from "mongoose";

const CategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    color: { type: String, default: "#00FF90" },
    emoji: { type: String, trim: true, maxlength: 8 },
    description: { type: String, trim: true },
  },
  { timestamps: true }
);

const Category = mongoose.model("Category", CategorySchema);

export default Category;




