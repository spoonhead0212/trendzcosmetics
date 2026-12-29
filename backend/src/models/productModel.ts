import mongoose, {Document, Schema, Query} from 'mongoose'
import slugify from 'slugify'

export interface IProduct extends Document {
    productName: string,
    category: 'skin care' | 'make up' | 'hair care' | 'fragrance',
    ratingAverage: number,
    ratingQuantity: number,
    price: number,
    stock: number,
    image: string,
    slug: string,
    unreleased?: boolean,
    createdAt: Date,
    updatedAt: Date,
}

// CREATE A SCHEMA FOR PRODUCTS
const productSchema = new Schema<IProduct>({
    productName: { 
        type: String, 
        required: [true, "productName is required"], 
        unique: true,
        trim: true 
    },
    category: {
    type: String,
    required: [true, "category is required"],
    lowercase: true,
    trim: true,
    enum: {
            values: ["skin care", "make up", "hair care", "fragrance"],
            message: "Category must be one of: skin care, make up, hair care, fragrance",
        }
    },
    price: { 
        type: Number, 
        required: [true, "price is required"], 
        min: [1, "price must be positive"] 
    },
    stock: {
        type: Number,
        required: [true, "stock is required"],
        min: [0, "stock cannot be negative"],
        default: 0,
    },
    ratingAverage: {
        type: Number,
        default: 4.5,
        min: [1, 'Rating must be above 1.0'],
        max: [5, 'Rating must not be above 5'],
    },
    ratingQuantity: {
        type: Number,
        default: 0
    },
    image: {
        type: String,
    },
    slug: {
        type: String
    },
    unreleased: {
        type: Boolean,
    }
},{ 
    toJSON: {virtuals: true}, 
    toObject: {virtuals: true },
    timestamps: true,
})

productSchema.index({ category: 1, price: 1 });

productSchema.virtual('reviews', {
    ref: 'Review',
    foreignField: 'product',
    localField: '_id'
})

// THIS MODIFIES THE DB
// THIS RUNS BEFORE ANY MONGOOSE OPERATION
productSchema.pre('save', async function(this: IProduct) {
    this.slug = slugify(this.productName, {lower: true})
})

// THIS RUNS ON ANY MONGOOSE OPERATION THAT STARTS WITH FIND
productSchema.pre(/^find/, async function(this: Query<any, any>) {
    this.find({unreleased: {$ne: true}})
})

productSchema.post(/^find/, async function(this: Query<any, any> & { start: number }) {
    console.log(`Query took ${Date.now() - this.start} milliseconds`);
})

// AGGREGATION MIDDLEWARE
// THIS WILL RUN WHEN YOUR CONTROLLER RUNS AN AGGREGATETION PIPELINE IT PUTS THIS IN FIRST BEFORE RUNNING YOUR CONTROLLER
productSchema.pre('aggregate', function() {
    this.pipeline().unshift({ $match: { unreleased: {$ne: true}}});
})

// CREATING MONGOOSE PRODUCT MODEL
const Product = mongoose.model<IProduct>('Product', productSchema)

export default Product
