import express from "express";
import mongoose from "mongoose";

const app = express();
app.use(express.json());

// ===============================
// MongoDB Connection
// ===============================
mongoose.connect("mongodb+srv://chhayaaprakashh:Chhaya123@chhaya.9z3la6y.mongodb.net/catalogDB")
.then(()=>console.log("MongoDB connected"))
.catch(err=>console.log(err));


// ===============================
// Variant Schema
// ===============================
const variantSchema = new mongoose.Schema({
  sku: String,
  color: String,
  price: Number,
  stock: Number
});


// ===============================
// Review Schema
// ===============================
const reviewSchema = new mongoose.Schema({
  userId: String,
  rating: Number,
  comment: String
});


// ===============================
// Product Schema
// ===============================
const productSchema = new mongoose.Schema({
  name: String,
  category: String,
  variants: [variantSchema],
  reviews: [reviewSchema],
  avgRating: Number
});

// Index for faster queries
productSchema.index({ category: 1 });

const Product = mongoose.model("Product", productSchema);


// ===============================
// Add Product
// ===============================
app.post("/products", async (req,res)=>{
  try{
    const product = new Product(req.body);
    await product.save();
    res.json(product);
  }
  catch(err){
    res.status(500).json(err);
  }
});


// ===============================
// Get All Products
// ===============================
app.get("/products", async (req,res)=>{
  try{
    const products = await Product.find();
    res.json(products);
  }
  catch(err){
    res.status(500).json(err);
  }
});


// ===============================
// Add Review
// ===============================
app.post("/products/:id/review", async (req,res)=>{
  try{
    const product = await Product.findById(req.params.id);

    if(!product){
      return res.status(404).json({message:"Product not found"});
    }

    product.reviews.push(req.body);

    // calculate avg rating
    const total = product.reviews.reduce((sum,r)=>sum+r.rating,0);
    product.avgRating = total / product.reviews.length;

    await product.save();

    res.json(product);
  }
  catch(err){
    res.status(500).json(err);
  }
});


// ===============================
// Aggregation: Average Rating
// ===============================
app.get("/ratings", async (req,res)=>{
  try{
    const result = await Product.aggregate([
      { $unwind: "$reviews" },
      {
        $group:{
          _id:"$name",
          avgRating:{ $avg:"$reviews.rating" }
        }
      }
    ]);

    res.json(result);
  }
  catch(err){
    res.status(500).json(err);
  }
});


// ===============================
// Update Stock
// ===============================
app.put("/stock/:sku", async (req,res)=>{
  try{
    const { stock } = req.body;

    const product = await Product.updateOne(
      { "variants.sku": req.params.sku },
      { $set: { "variants.$.stock": stock } }
    );

    res.json(product);
  }
  catch(err){
    res.status(500).json(err);
  }
});


// ===============================
const PORT = 3000;
app.listen(PORT,()=>{
  console.log("Catalog API running on port 3000");
});